import { useState } from 'react';
import type { Analysis, Portfolio } from '../../../lib/reportAnalysis';

export const money = (n: number) =>
  '₹' + (n / 100).toLocaleString('en-IN', { minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: 2 });
export const signed = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + money(Math.abs(n));
export const change = (now: number, before: number) =>
  before
    ? (now - before > 0 ? '+' : '') + (((now - before) / before) * 100).toFixed(1) + '%'
    : now
      ? 'New collections'
      : 'No change';
export const tone = (n: number) => (n > 0 ? 'gain' : n < 0 ? 'loss' : '');
const compact = (n: number) =>
  n >= 1e9
    ? '₹' + (n / 1e9).toFixed(1) + 'Cr'
    : n >= 1e7
      ? '₹' + (n / 1e7).toFixed(1) + 'L'
      : n >= 1e5
        ? '₹' + (n / 1e5).toFixed(1) + 'K'
        : money(n);

export function Trend({ data, partial }: { data: Analysis; partial: boolean }) {
  const { trend } = data.range;
  const [index, setIndex] = useState(5);
  const peak = Math.max(...trend.map((t) => t.cash + t.ledger), 1);
  const focus = trend[index];
  return (
    <section className="r-card trend">
      <h2>Monthly collections</h2>
      <p>Six months{partial ? ' · Latest month in progress' : ''}</p>
      <div className="r-bars">
        {trend.map((b, i) => {
          const sum = b.cash + b.ledger;
          return (
            <button
              key={b.start}
              aria-pressed={index === i}
              title={b.label + ' · ' + money(sum)}
              onClick={() => setIndex(i)}
              onFocus={() => setIndex(i)}
              onMouseEnter={() => setIndex(i)}
            >
              <b>{compact(sum)}</b>
              <span style={{ height: Math.max(2, (115 * sum) / peak), background: sum ? '#01789e' : '#cbdbe5' }}>
                <i style={{ height: (sum ? (100 * b.cash) / sum : 0) + '%' }} />
              </span>
              {b.label}
            </button>
          );
        })}
      </div>
      <div className="bar-key">
        <b>
          {focus.label} · {money(focus.cash + focus.ledger)}
        </b>
        <span>
          <i />
          Ledger {money(focus.ledger)}
        </span>
        <span>
          <i />
          Cash book {money(focus.cash)}
        </span>
      </div>
    </section>
  );
}

type Select = { data: Analysis; select: (g: Portfolio) => void };
export function Share({ data, select }: Select) {
  const [mix, setMix] = useState(!data.range.compare);
  const amounts = data.list
    .map((g) => ({ g, value: mix ? g.paid : Math.max(0, -g.delta) }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);
  const sum = amounts.reduce((s, r) => s + r.value, 0);
  const slices = amounts.slice(0, 4).map((r) => ({ group: r.g, name: r.g.name, value: r.value }));
  const other = sum - slices.reduce((s, r) => s + r.value, 0);
  const parts: { name: string; value: number; group?: Portfolio }[] = [
    ...slices,
    ...(other ? [{ name: 'Other groups', value: other }] : []),
  ];
  const colors = mix
    ? ['#005e7d', '#10bdb5', '#5e80be', '#223755', '#b5c8d8']
    : ['#aa3847', '#dc7550', '#db9f39', '#705575', '#b5c8d8'];
  let cursor = 0;
  const stops = parts.map((r, i) => {
    const start = cursor;
    cursor += (r.value / sum) * 100;
    return colors[i] + ' ' + start + '% ' + cursor + '%';
  });
  return (
    <section className="r-card">
      <div className="r-line">
        <h2>{mix ? 'Collection mix' : 'Where collections fell'}</h2>
        {!!data.range.compare && (
          <button className="r-link" onClick={() => setMix(!mix)}>
            {mix ? 'See declines' : 'See mix'}
          </button>
        )}
      </div>
      <p>{mix ? 'Share of payments received' : 'Share of gross decline before gains'}</p>
      <div className="share-layout">
        <div
          className="r-ring"
          style={{ background: sum ? 'conic-gradient(' + stops.join(',') + ')' : '#e6eff5' }}
          title={money(sum)}
        >
          <div>
            <strong>{compact(sum)}</strong>
            {mix ? 'Collected' : 'Decline'}
          </div>
        </div>
        <div className="share-list">
          {parts.map((r, i) => (
            <button key={r.group?.id || 'others'} disabled={!r.group} onClick={() => r.group && select(r.group)}>
              <i style={{ background: colors[i] }} />
              <span>
                {r.name}
                <small>{money(r.value)}</small>
              </span>
              <b>{((100 * r.value) / sum).toFixed(1)}%</b>
            </button>
          ))}
          {!sum && (
            <p>
              {mix
                ? 'No collections for this period.'
                : !data.total.previous
                  ? 'No prior collections to compare.'
                  : 'No group collected less than in the comparison period.'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function Network({ data, select, openMember }: { openMember: (id: string) => void } & Select) {
  const [id, setId] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const g = data.list.find((x) => x.id === id) ?? data.list[0];
  if (!g) return <section className="r-card">No group relationships available.</section>;
  const matches = g.people.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()));
  const current = Math.min(page, Math.max(0, Math.ceil(matches.length / 6) - 1));
  const shown = matches.slice(current * 6, current * 6 + 6);
  const others = data.list.filter(
    (group) => group.id !== g.id && group.people.some((m) => shown.some((x) => x.id === m.id)),
  );
  const linked = others.slice(0, 6);
  const height = Math.max(3, shown.length, linked.length) * 72;
  const y = (i: number, n: number) => (height * (i + 0.5)) / n;
  function pick(next: string) {
    setId(next);
    setPage(0);
    setQuery('');
  }
  return (
    <section className="r-card network">
      <div className="r-line">
        <h2>Membership network</h2>
        <select aria-label="Network group" value={g.id} onChange={(e) => pick(e.target.value)}>
          {data.list.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Find a member"
          aria-label="Find a member"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
        />
      </div>
      <p>
        Follow a line from a group to a member and their other groups. Amounts show collections for this period.
        Red marks overdue balances today.
      </p>
      {!!shown.length ? (
        <div className="graph-scroll">
          <div className="graph-labels">
            <span>Selected group</span>
            <span>Members</span>
            <span>Shared groups</span>
          </div>
          <div className="graph" style={{ height }}>
            <svg viewBox={'0 0 900 ' + height} preserveAspectRatio="none" aria-hidden="true">
              {shown.map((m, i) => (
                <g key={m.id}>
                  <path
                    d={`M180 ${height / 2} C280 ${height / 2} 270 ${y(i, shown.length)} 370 ${y(i, shown.length)}`}
                  />
                  {linked.map(
                    (x, k) =>
                      x.people.some((p) => p.id === m.id) && (
                        <path
                          key={x.id}
                          d={`M530 ${y(i, shown.length)} C650 ${y(i, shown.length)} 610 ${y(k, linked.length)} 720 ${y(k, linked.length)}`}
                        />
                      ),
                  )}
                </g>
              ))}
            </svg>
            <div>
              <button className="origin" onClick={() => select(g)}>
                {g.name}
                <small>
                  {g.people.length} members · {money(g.paid)}
                </small>
              </button>
            </div>
            <div>
              {shown.map((m) => (
                <button
                  key={m.id}
                  className={m.overdue ? 'late' : ''}
                  onClick={() => openMember(m.id)}
                  title={m.name}
                >
                  <span>{m.name}</span>
                  <small>{m.overdue ? money(m.overdue) + ' overdue' : money(m.paid) + ' paid'}</small>
                </button>
              ))}
            </div>
            <div>
              {linked.map((x) => (
                <button key={x.id} onClick={() => pick(x.id)} title={x.name}>
                  <span>{x.name}</span>
                  <small>{money(x.paid)} · Explore</small>
                </button>
              ))}
              {!linked.length && <p>No shared groups for these members.</p>}
            </div>
          </div>
        </div>
      ) : (
        <p>No matching members.</p>
      )}
      <div className="r-line">
        <p>
          {matches.length} members · Page {current + 1} of {Math.max(1, Math.ceil(matches.length / 6))}
          {others.length > 6 ? ' · Showing 6 of ' + others.length + ' connected groups' : ''}
        </p>
        <button disabled={!current} onClick={() => setPage(current - 1)}>
          Previous
        </button>
        <button disabled={(current + 1) * 6 >= matches.length} onClick={() => setPage(current + 1)}>
          Next
        </button>
      </div>
      {others.length > 6 && (
        <details>
          <summary>All connected groups for this page</summary>
          {others.map((x) => (
            <button key={x.id} onClick={() => pick(x.id)}>
              {x.name}
            </button>
          ))}
        </details>
      )}
    </section>
  );
}
