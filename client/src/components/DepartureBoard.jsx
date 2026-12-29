import { Link } from 'react-router-dom';
import { fmtDate, money, upcoming } from '../data/siteConfig.js';

/** Next departures across Kerala packages, soonest first. */
export default function DepartureBoard({ packages = [], limit = 5 }) {
  const rows = packages
    .map((p) => ({ p, next: upcoming(p.departureDates)[0] }))
    .filter((r) => r.next)
    .sort((a, b) => a.next - b.next)
    .slice(0, limit);
  if (!rows.length) return null;
  return (
    <section className="board" aria-labelledby="board-h">
      <div className="board-head">
        <h2 id="board-h" className="board-title">Next upcoming Kerala departures</h2>
        <Link to="/packages" className="board-link">See all tours ›</Link>
      </div>
      <ul className="plain">
        {rows.map(({ p, next }) => (
          <li key={p.slug}>
            <Link to={`/packages/${p.slug}`} className="board-row">
              <time className="board-date" dateTime={next.toISOString().slice(0, 10)}>
                <strong>{fmtDate(next, { day: 'numeric' })}</strong>
                <span>{fmtDate(next, { month: 'short' })}</span>
              </time>
              <span className="board-trip">
                <strong>{p.title}</strong>
                <small>{p.durationDays} days · {p.destinationName} · {p.region}</small>
              </span>
              <span className="board-price">{money(p.priceInr)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
