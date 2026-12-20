import React, { useEffect, useMemo, useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAdminParentBack } from '../../lib/hooks/admin/useAdminParentBack';
import { buildCsvDocument, paiseToCsvAmount as amount, shareCsvFile } from '../../lib/csvExport';
import ReportExport from '../../components/ReportExport';
import { analyse, Analysis, Period, Portfolio } from '../../lib/reportAnalysis';
import { reportSource, reportTables } from '../../lib/reportSource';
import { Trend, Share, Network, money, change, tone, signed } from '../../components/admin/analytics/Visuals';
import { reportStyles } from '../../components/admin/analytics/styles';

const labels = { month: 'This month', lastMonth: 'Last month', all: 'All time' };
const tabs = ['Overview', 'Group performance', 'Membership network'];
const safe = (s: string) => (/^\s*[=+@-]/.test(s) ? "'" + s : s);

async function csv(data: Analysis, period: Period) {
  const rows = data.list.flatMap((g) =>
    (g.people.length ? g.people : [null]).map((p, i) => [
      safe(g.name),
      safe(g.status),
      p ? safe(p.name) : '',
      amount(p?.paid),
      i ? '' : amount(g.paid),
      amount(p?.dividends),
      amount(p?.overdue),
      amount(p?.outstanding),
      data.range.compare && p ? amount(p.matched - p.previous) : '',
      g.id,
      p?.id,
    ]),
  );
  const content = buildCsvDocument(
    [
      ['Period', labels[period]],
      ['Conflicting auction cycles', String(data.conflicts.length)],
      ['As of (IST)', data.range.today],
      ['Comparison', data.range.compare || 'None'],
    ],
    [
      'Group',
      'Status',
      'Member',
      'Paid INR',
      'Group total INR (once)',
      'Dividend INR',
      'Overdue today INR',
      'Outstanding now INR',
      'Change INR',
      'Group ID',
      'Customer ID',
    ],
    rows,
    'Collections',
  );
  return shareCsvFile({ content, filename: 'VSYK-' + period + '-' + data.range.today + '.csv' });
}

function Groups({
  data,
  id,
  select,
  openMember,
}: {
  data: Analysis;
  id: string;
  select: (id: string) => void;
  openMember: (id: string) => void;
}) {
  const [query, search] = useState('');
  const [sort, order] = useState('paid');
  const term = query.trim().toLowerCase();
  const matches = (s: string) => s.toLowerCase().includes(term);
  const list = data.list.filter((g) => matches(g.name) || g.people.some((p) => matches(p.name)));
  if (sort === 'overdue') list.sort((a, b) => b.overdue - a.overdue);
  if (sort === 'drop' || sort === 'rise') list.sort((a, b) => (sort === 'drop' ? 1 : -1) * (a.delta - b.delta));
  const group = list.find((x) => x.id === id);
  return (
    <section className="r-card">
      <div className="r-line">
        <h2>Groups ({list.length})</h2>
        <input
          aria-label="Search groups or members"
          placeholder="Search groups or members"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select value={sort} aria-label="Sort groups" onChange={(e) => order(e.target.value)}>
          <option value="paid">Most collected</option>
          <option value="overdue">Most overdue</option>
          {!!data.range.compare && (
            <>
              <option value="drop">Largest decline</option>
              <option value="rise">Largest gain</option>
            </>
          )}
        </select>
      </div>
      {group && (
        <div className="r-detail">
          <div className="r-line">
            <h2>{group.name}</h2>
            <ReportExport admin groupId={group.id} />
            <button onClick={() => select('')}>Close</button>
          </div>
          <p>
            {group.people.length} members · Chit value {money(group.value)} · {money(group.lifetime)} collected
            since opening
            {group.value * group.shares > 0
              ? ' (' +
                Math.min(100, (100 * group.lifetime) / (group.value * group.shares)).toFixed(1) +
                '% of subscribed value)'
              : ''}
          </p>
          <div className="r-scroll">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Collected</th>
                  <th>Dividends</th>
                  <th>Overdue today</th>
                </tr>
              </thead>
              <tbody>
                {group.people
                  .filter((p) => matches(group.name) || matches(p.name))
                  .map((p) => (
                    <tr key={p.id}>
                      <td>
                        <button className="r-link" onClick={() => openMember(p.id)}>
                          {p.name}
                        </button>
                      </td>
                      <td>{money(p.paid)}</td>
                      <td>{money(p.dividends)}</td>
                      <td className={p.overdue ? 'loss' : ''}>{money(p.overdue)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p>Select a group for member balances and its PDF report.</p>
      <div className="r-scroll">
        <table>
          <thead>
            <tr>
              <th>Group</th>
              <th>Members</th>
              <th>Collected</th>
              {!!data.range.compare && <th>Change</th>}
              <th>Dividends</th>
              <th>Overdue today</th>
            </tr>
          </thead>
          <tbody>
            {list.map((g) => (
              <tr key={g.id} aria-selected={id === g.id}>
                <td>
                  <button className="r-link" onClick={() => select(g.id)}>
                    {g.name} ›
                  </button>
                  <small>{g.status}</small>
                </td>
                <td>{g.people.length}</td>
                <td>{money(g.paid)}</td>
                {!!data.range.compare && <td className={tone(g.delta)}>{signed(g.delta)}</td>}
                <td>{money(g.dividends)}</td>
                <td className={g.overdue ? 'loss' : ''}>{money(g.overdue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!list.length && <p>No matching groups.</p>}
    </section>
  );
}

function Drivers({ data, select }: { data: Analysis; select: (g: Portfolio) => void }) {
  return (
    <div className="r-pair">
      {[1, -1].map((sign) => {
        const rows = data.list.filter((g) => sign * g.delta > 0).sort((a, b) => sign * (b.delta - a.delta));
        const sum = rows.reduce((s, g) => s + g.delta, 0);
        return (
          <section className="r-card" key={sign}>
            <div className="r-line">
              <h2>{sign > 0 ? 'Largest gains' : 'Largest declines'}</h2>
              <strong className={tone(sum)}>{signed(sum)}</strong>
            </div>
            <p>{rows.length} groups · Showing up to five</p>
            {rows.slice(0, 5).map((g) => (
              <button className="driver" key={g.id} onClick={() => select(g)}>
                <span>
                  {g.name}
                  <small>
                    {money(g.previous)} → {money(g.matched)}
                  </small>
                </span>
                <b className={tone(g.delta)}>{signed(g.delta)}</b>
              </button>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export default function Reports() {
  const router = useRouter();
  const back = useAdminParentBack('/admin/settings');
  const [period, setPeriod] = useState<Period>('month');
  const [tab, setTab] = useState(0);
  const [id, setId] = useState('');
  const body = React.useRef<HTMLDivElement>(null);
  const {
    data: source,
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['admin-report-analytics'],
    queryFn: reportSource,
    refetchInterval: 60000,
    retry: 1,
    gcTime: 0,
  });
  useEffect(() => {
    const channel = supabase.channel('admin-analytics');
    let timer: ReturnType<typeof setTimeout>;
    for (const table of reportTables)
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => refetch({ cancelRefetch: false }), 1000);
      });
    channel.subscribe();
    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [refetch]);
  const data = useMemo(() => source && analyse(source, period), [source, period]);
  function view(index: number, group = '') {
    setTab(index);
    setId(group);
    body.current?.scrollTo(0, 0);
  }
  const select = (g: Portfolio) => view(1, g.id);
  const openMember = (id: string) => router.push(('/admin/customers/' + id) as any);
  const total = data?.total;
  const delta = total ? total.matched - total.previous : 0;
  return (
    <div className="reports">
      <style>{reportStyles}</style>
      <div className="r-head">
        <div className="r-line">
          <button aria-label="Back" onClick={() => back()}>
            ←
          </button>
          <h1>Reports &amp; Analytics</h1>
          <select
            aria-label="Reporting period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as Period)}
          >
            {Object.entries(labels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <button onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? 'Updating…' : 'Refresh'}
          </button>
          <ReportExport
            admin
            csvLabel={labels[period] + ' · CSV'}
            csv={data ? () => csv(data, period) : undefined}
            style={{ backgroundColor: '#005e7d', borderRadius: 9, paddingVertical: 10, paddingHorizontal: 18 }}
          >
            <Text style={{ color: 'white', fontFamily: 'Inter_600SemiBold' }}>Export</Text>
          </ReportExport>
        </div>
        <div className="r-tabs">
          {tabs.map((name, i) => (
            <button key={i} aria-pressed={tab === i} onClick={() => view(i)}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="r-body" ref={body}>
        <div className="r-content" key={tab}>
          {isError && (
            <div role="alert">
              Could not refresh the report. {data ? 'Showing the last successful snapshot.' : ''}{' '}
              <button onClick={() => refetch()}>Retry</button>
            </div>
          )}
          {!data && !isError && <p role="status">Loading group and payment records…</p>}
          {data && source && total && (
            <>
              <div className="r-line r-meta">
                <b>
                  {data.range.compare ? 'Collection change · ' + data.range.compare : 'All recorded collections'}
                </b>
                <span>
                  Updated{' '}
                  {new Date(source.at).toLocaleString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}{' '}
                  IST
                </span>
              </div>
              {!!(data.skipped + data.unknownDues + data.unallocated) && (
                <div role="alert">
                  Check balances · {data.skipped} unmatched or invalid records excluded · {data.unknownDues}{' '}
                  unknown dues excluded · {data.unallocated} payments without a cycle. Overdue totals may be
                  incomplete or overstated.
                </div>
              )}
              {data.conflicts.map((c) => (
                <div role="alert" key={c.group + c.cycle}>
                  {c.group} · Cycle {c.cycle} has conflicting auction dues. Reports use{' '}
                  {c.used == null ? 'an unknown amount' : money(c.used)} per full ticket. Another record shows{' '}
                  {c.other == null ? 'an unknown amount' : money(c.other)}. Verify before collecting.
                </div>
              ))}
              {tab === 0 ? (
                <>
                  <div className="r-kpis">
                    <div>
                      <span>Collections</span>
                      <strong>{money(total.paid)}</strong>
                      <small>{total.count} payments</small>
                    </div>
                    {data.range.compare && (
                      <div>
                        <span>Collection change · {signed(delta)}</span>
                        <strong className={tone(delta)}>{change(total.matched, total.previous)}</strong>
                        <small>
                          {money(total.matched)} vs {money(total.previous)}
                        </small>
                      </div>
                    )}
                    <div>
                      <span>Dividends</span>
                      <strong>{money(total.dividends)}</strong>
                      <small>Recorded separately</small>
                    </div>
                    <div>
                      <span>Paying members</span>
                      <strong>{data.payers}</strong>
                      <small>{data.members} members overall</small>
                    </div>
                  </div>
                  <div className="r-pair">
                    <Trend data={data} partial={period !== 'lastMonth'} />
                    <Share key={period} data={data} select={select} />
                  </div>
                  <section className="r-card">
                    <div className="r-line">
                      <h2>Operations today</h2>
                      <span>
                        {data.active} active groups · {data.list.length} total
                      </span>
                    </div>
                    <div className="r-actions">
                      <button onClick={() => router.push('/admin/collections/followups')}>
                        <span>Overdue balance ↗</span>
                        <strong className={total.overdue ? 'loss' : ''}>{money(total.overdue)}</strong>
                        <small>Of {money(total.outstanding)} outstanding in total</small>
                      </button>
                      <button onClick={() => router.push('/admin/collections/approvals')}>
                        <span>Pending approval {source.pending ? '(' + source.pending.length + ')' : ''} ↗</span>
                        <strong>{data.pending === null ? 'Unavailable' : money(data.pending)}</strong>
                      </button>
                      <button onClick={() => router.push('/admin/auctions')}>
                        <span>Live auctions ↗</span>
                        <strong>{data.live}</strong>
                      </button>
                    </div>
                  </section>
                  {!!data.range.compare && <Drivers data={data} select={select} />}
                </>
              ) : tab === 1 ? (
                <Groups key={period} data={data} id={id} select={(key) => view(1, key)} openMember={openMember} />
              ) : (
                <Network data={data} select={select} openMember={openMember} />
              )}
              <p>
                Collections include completed instalments and cash book entries. Overdue balances use known past
                dues on active or bidding tickets. CSV uses the selected period. Choose PDF dates in Export.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
