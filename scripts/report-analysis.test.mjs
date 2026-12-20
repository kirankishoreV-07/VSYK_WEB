import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse, periods } from '../portal/lib/reportAnalysis.ts';

const at = Date.parse('2026-03-31T11:00:00+05:30');
const group = { id: 'g', status: 'active', name: 'One', duration_months: 3, monthly_installment: 50000 };
const ticket = { id: 't', customer_id: 'a', chit_group_id: 'g', bid_status: 'active', participation_share: 0.5 };
const payment = {
  chit_member_id: 't',
  status: 'completed',
  payment_type: 'installment',
  amount: 10000,
  transaction_date: '2026-03-01T00:00:00+05:30',
  payment_schedules: { month_number: 1 },
};
const source = {
  at,
  groups: [group],
  members: [ticket],
  ledger: [payment],
  cash: [],
  auctions: [],
  schedules: [],
  pending: null,
};

test('January and December roll over at IST midnight', () => {
  const range = periods(Date.parse('2025-12-31T18:30:00Z'), 'month');
  assert.equal(range.today, '2026-01-01');
  assert.equal(range.previous, Date.parse('2025-12-01T00:00:00+05:30'));
  assert.equal(range.comparisonEnd - range.previous, 1);
});

test('longer current month includes late days only in full totals', () => {
  const input = {
    ...source,
    ledger: [
      payment,
      { ...payment, transaction_date: '2026-03-29T00:00:00+05:30' },
      { ...payment, transaction_date: '2026-02-28T23:59:59+05:30', amount: 8000 },
      { ...payment, status: 'pending' },
      { ...payment, payment_type: 'dividend' },
      { ...payment, transaction_date: '2026-03-31T12:00:00+05:30' },
    ],
  };
  const result = analyse(input, 'month');
  assert.equal(result.total.paid, 20000);
  assert.equal(result.list[0].delta, 2000);
  assert.equal(result.total.dividends, 10000);
  assert.equal(result.range.trend.at(-1).ledger, 20000);
  assert.equal(analyse(input, 'lastMonth').total.paid, 8000);
  assert.equal(analyse(input, 'all').total.paid, 28000);
});

test('shared customers count once, pending approvals stay separate', () => {
  const result = analyse(
    {
      ...source,
      groups: [group, { ...group, id: 'h', accounting_type: 'unaccounted' }],
      members: [ticket, { ...ticket, id: 'u', chit_group_id: 'h' }],
      pending: [{ amount: 9000 }],
      cash: [{ recorded_at: payment.transaction_date, chit_member_id: 'u', month_number: 1, amount: 5500 }],
    },
    'month',
  );
  assert.equal(result.members, 1);
  assert.equal(result.payers, 1);
  assert.equal(result.total.paid, 15500);
  assert.equal(result.pending, 9000);
});

test('partial overdue balance independent of period, exceptions counted', () => {
  const due = { chit_member_id: 't', month_number: 1, due_date: '2026-03-01', paid: false };
  const input = {
    ...source,
    schedules: [due, { ...due, month_number: 2 }, { ...due, due_date: '2026-03-31', month_number: 3 }],
    ledger: [payment, { ...payment, chit_member_id: 'missing' }, { ...payment, payment_schedules: null }],
  };
  const result = analyse(input, 'lastMonth');
  assert.equal(result.total.overdue, 15000);
  assert.equal(result.total.paid, 0);
  assert.equal(result.skipped, 1);
  assert.equal(result.unknownDues, 1);
  assert.equal(result.unallocated, 1);
  assert.equal(result.pending, null);
});

test('duplicate completed auctions follow PDF order and warn on different dues', () => {
  const a = { chit_group_id: 'g', auction_number: 2, status: 'completed', final_due_amount: 0 };
  const due = { chit_member_id: 't', month_number: 2, due_date: '2026-03-01', paid: false };
  const result = analyse(
    { ...source, auctions: [a, { ...a, final_due_amount: 85000 }], schedules: [due] },
    'month',
  );
  assert.equal(result.total.overdue, 0);
  assert.equal(result.total.outstanding, 15000);
  assert.equal(result.conflicts.length, 1);
  assert.equal(result.conflicts[0].other, 85000);
});
