import { Link } from 'react-router-dom';
import SmartImage from './SmartImage.jsx';

export default function DestinationCard({ dest, large = false }) {
  return (
    <Link to={`/destinations/${dest.slug}`} className={`dest-card ${large ? 'dest-large' : ''}`}>
      <SmartImage src={dest.image.url} alt={dest.image.alt} />
      <div className="dest-text">
        <h3>{dest.name}</h3>
        <p>{dest.tagline}</p>
      </div>
    </Link>
  );
}
