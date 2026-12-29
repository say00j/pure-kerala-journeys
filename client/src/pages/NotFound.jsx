import { Link } from 'react-router-dom';
import SEO from '../components/SEO.jsx';

export default function NotFound({ what = 'page' }) {
  return (
    <div className="container state">
      <SEO title="Page not found" description="This page does not exist." />
      <h1>We could not find that {what}</h1>
      <p>It may have moved or is no longer available.</p>
      <p><Link to="/packages" className="btn btn-accent">See all packages</Link></p>
    </div>
  );
}
