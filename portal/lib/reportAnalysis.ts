// Monetary values remain in paise. Calendar boundaries are in India, independent
// of the browser timezone. Snapshot balances never move with the ledger filter.
export type Period = 'month' | 'lastMonth' | 'all';
type Group = {
  id: string;
  name: string;
  status: string;
  value: number;
  accounting_type: string;
  monthly_installment: number;
  duration_months: number;
};
type Ticket = {
  id: string;
  chit_group_id: string;
  customer_id: string;
  participation_share: number;
  bid_status: string;
  customers: { full_name: string } | null;
};
type Entry = {
  id: string;
  chit_member_id: string;
  amount: number;
  month_number?: number;
  recorded_at?: string;
  transaction_date?: string;
  payment_type?: string;
  status?: string;
  notes?: string;
  payment_schedules?: { month_number: number };
  auctions?: { auction_number: number };
};
type Auction = {
  chit_group_id: string;
  auction_number: number;
  status: string;
  final_due_amount: number | null;
  installment_due: number | null;
};
type Schedule = { chit_member_id: string; month_number: number; amount: number; paid: boolean; due_date: string };
export type Source = {
  groups: Group[];
  members: Ticket[];
  ledger: Entry[];
  cash: Entry[];
  auctions: Auction[];
  schedules: Schedule[];
  pending: { amount: number }[] | null;
  at: number;
};
const offset = 330 * 60000;
const date = (ms: number) => new Date(ms + offset);
export function periods(at: number, period: Period) {
  const now = date(at);
  const y = now.getUTCFullYear(),
    m = now.getUTCMonth();
  const month = (n: number) => Date.UTC(y, m + n, 1) - offset;
  const start = period === 'month' ? month(0) : period === 'lastMonth' ? month(-1) : -Infinity;
  const end = period === 'lastMonth' ? month(0) : at + 1;
  const previous = period === 'month' ? month(-1) : month(-2);
  const comparisonEnd = period === 'month' ? Math.min(month(0), previous + end - start) : month(-1);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  // When the preceding month was shorter, use the same elapsed days for both.
  const matchedEnd = period === 'month' ? Math.min(end, start + days * 86400000) : end;
  const label = (n: number) =>
    date(n).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });
  const range = (a: number, b: number) => label(a) + ' – ' + label(b - 1);
  const compare = period === 'all' ? '' : range(start, matchedEnd) + ' vs ' + range(previous, comparisonEnd);
  const trend = Array.from({ length: 6 }, (_, i) => {
    const a = month(i - 5 - (period === 'lastMonth' ? 1 : 0));
    return {
      start: a,
      label: date(a).toLocaleDateString('en-GB', { timeZone: 'UTC', month: 'short', year: '2-digit' }),
      cash: 0,
      ledger: 0,
    };
  });
  return {
    start,
    end,
    previous,
    comparisonEnd,
    matchedEnd,
    compare,
    trend,
    today: now.toISOString().slice(0, 10),
  };
}
const totals = () => ({
  paid: 0,
  dividends: 0,
  previous: 0,
  matched: 0,
  overdue: 0,
  outstanding: 0,
  cash: 0,
  count: 0,
});
type Person = ReturnType<typeof totals> & { id: string; name: string };
export type Portfolio = Group &
  ReturnType<typeof totals> & { people: Person[]; shares: number; lifetime: number; delta: number };
export function analyse(source: Source, period: Period) {
  const range = periods(source.at, period);
  const groups = new Map<string, Portfolio>();
  const people = new Map<string, Person>();
  const tickets = new Map<string, { group: Portfolio; person: Person; ticket: Ticket }>();
  const paidByCycle = new Map<string, number>();
  const auctions = new Map<string, Auction>();
  const payers = new Set<string>();
  let skipped = 0,
    unallocated = 0,
    unknownDues = 0;
  for (const g of source.groups)
    groups.set(g.id, { ...g, ...totals(), shares: 0, lifetime: 0, people: [], delta: 0 });
  for (const ticket of source.members) {
    const group = groups.get(ticket.chit_group_id);
    if (!group) {
      skipped++;
      continue;
    }
    const key = group.id + '/' + ticket.customer_id;
    let person = people.get(key);
    if (!person) {
      person = { ...totals(), id: ticket.customer_id, name: ticket.customers?.full_name || 'Unknown member' };
      people.set(key, person);
      group.people.push(person);
    }
    group.shares += Number(ticket.participation_share) || 1;
    tickets.set(ticket.id, { group, person, ticket });
  }
  // Both readers order by ID. The statement engine uses the first completed
  // auction per cycle. Surface conflicting alternatives for office review.
  const conflicts = new Map<string, { group: string; cycle: number; used: number | null; other: number | null }>();
  const auctionDue = (a: Auction) =>
    a.final_due_amount ?? (Number(a.installment_due) > 0 ? a.installment_due : null);
  for (const a of source.auctions) {
    if (a.status !== 'completed') continue;
    const key = a.chit_group_id + '/' + a.auction_number;
    const first = auctions.get(key);
    if (!first) auctions.set(key, a);
    else if (auctionDue(first) !== auctionDue(a)) {
      conflicts.set(key, {
        group: groups.get(a.chit_group_id)?.name || 'Unknown group',
        cycle: a.auction_number,
        used: auctionDue(first),
        other: auctionDue(a),
      });
    }
  }
  const total = totals();
  const recent = range.trend.slice().reverse();
  function record(e: Entry, cash: boolean) {
    if (!cash && (e.status !== 'completed' || !['installment', 'dividend'].includes(e.payment_type || ''))) return;
    const link = tickets.get(e.chit_member_id);
    const stamp = Date.parse((cash ? e.recorded_at : e.transaction_date) || '');
    const amount = Number(e.amount);
    if (!link || !Number.isFinite(stamp) || !Number.isSafeInteger(amount) || amount < 0) {
      skipped++;
      return;
    }
    if (stamp > source.at || !amount) return;
    const { group, person } = link;
    const rows = [group, person, total];
    const selected = stamp >= range.start && stamp < range.end;
    if (!cash && e.payment_type === 'dividend') {
      if (selected) for (const row of rows) row.dividends += amount;
      return;
    }
    group.lifetime += amount;
    if ((group.accounting_type === 'unaccounted') === cash) {
      const cycle =
        e.month_number ??
        e.payment_schedules?.month_number ??
        e.auctions?.auction_number ??
        Number(e.notes?.match(/Month\s+(\d+)/i)?.[1]);
      if (cycle) {
        const key = e.chit_member_id + '/' + cycle;
        paidByCycle.set(key, (paidByCycle.get(key) || 0) + amount);
      } else unallocated++;
    }
    if (selected) payers.add(person.id);
    for (const row of rows) {
      if (selected) {
        row.paid += amount;
        row.count++;
        if (cash) row.cash += amount;
      }
      if (period !== 'all' && stamp >= range.previous && stamp < range.comparisonEnd) row.previous += amount;
      if (selected && stamp < range.matchedEnd) row.matched += amount;
    }
    if (stamp < range.end) {
      const bucket = recent.find((b) => stamp >= b.start);
      if (bucket) bucket[cash ? 'cash' : 'ledger'] += amount;
    }
  }
  source.cash.forEach((e) => record(e, true));
  source.ledger.forEach((e) => record(e, false));
  const schedules = new Map<string, Schedule>();
  for (const s of source.schedules) {
    const key = s.chit_member_id + '/' + s.month_number;
    if (!schedules.has(key)) schedules.set(key, s);
  }
  for (const { group, person, ticket } of tickets.values()) {
    if (!['active', 'bidding'].includes(ticket.bid_status) || group.status === 'draft') continue;
    for (let n = 1; n <= group.duration_months; n++) {
      const key = ticket.id + '/' + n;
      const s = schedules.get(key);
      const late = !!s?.due_date && s.due_date.slice(0, 10) < range.today;
      const a = auctions.get(group.id + '/' + n);
      const base = a ? auctionDue(a) : n === 1 ? group.monthly_installment : null;
      if (base == null) {
        if (late) unknownDues++;
        continue;
      }
      const cash = group.accounting_type === 'unaccounted';
      const scaled = Math.round(Number(base) * (Number(ticket.participation_share) || 1));
      const due = cash ? Math.round(scaled / 100) * 100 : scaled;
      const paid = Math.max(paidByCycle.get(key) || 0, !cash && s?.paid ? Number(s.amount) : 0);
      if (!Number.isFinite(due + paid)) {
        unknownDues++;
        continue;
      }
      const left = Math.max(0, due - paid);
      for (const row of [group, person, total]) {
        row.outstanding += left;
        if (late) row.overdue += left;
      }
    }
  }
  const list = Array.from(groups.values());
  for (const g of list) {
    g.delta = g.matched - g.previous;
    g.people.sort((a, b) => b.overdue - a.overdue || b.paid - a.paid || a.name.localeCompare(b.name));
  }
  list.sort((a, b) => b.paid - a.paid || b.overdue - a.overdue || a.name.localeCompare(b.name));
  return {
    range,
    total,
    list,
    skipped,
    unallocated,
    conflicts: Array.from(conflicts.values()),
    unknownDues,
    payers: payers.size,
    members: new Set(source.members.map((m) => m.customer_id)).size,
    active: list.filter((g) => g.status === 'active').length,
    live: source.auctions.filter((a) => a.status === 'live').length,
    pending: source.pending?.reduce((sum, p) => sum + Number(p.amount), 0) ?? null,
  };
}
export type Analysis = ReturnType<typeof analyse>;
