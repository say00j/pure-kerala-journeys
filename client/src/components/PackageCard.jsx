import { Link } from 'react-router-dom';
import SmartImage from './SmartImage.jsx';
import { fmtDate, money, upcoming } from '../data/siteConfig.js';

export default function PackageCard({ pkg }) {
  const nextDate = upcoming(pkg.departureDates)[0];
  return (
    <article className="card pkg-card">
      <Link to={`/packages/${pkg.slug}`} className="card-link">
        <div className="card-media">
          <SmartImage src={pkg.heroImage?.url} alt={pkg.heroImage?.alt || pkg.title} />
        </div>
        <div className="card-body">
          <p className="meta">
            {pkg.destinationName} · {pkg.durationDays} days / {pkg.durationNights} nights
            {nextDate ? ` · Next: ${fmtDate(nextDate, { day: 'numeric', month: 'short' })}` : ''}
          </p>
          <h3>{pkg.title}</h3>
          <p>{pkg.summary}</p>
          <div className="card-foot">
            <span className="price"><small>From</small> {money(pkg.priceInr)} <small>/ person</small></span>
            <span className="link-text">Book / Itinerary</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
