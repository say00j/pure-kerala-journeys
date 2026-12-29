import { Link, useParams } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import SmartImage from '../components/SmartImage.jsx';
import PackageCard from '../components/PackageCard.jsx';
import { CardSkeletons, ErrorState, EmptyState } from '../components/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../api/client.js';
import destinations from '../data/destinations.json';
import NotFound from './NotFound.jsx';

export default function DestinationDetail() {
  const { slug } = useParams();
  const dest = destinations.find((d) => d.slug === slug);
  const { data, loading, error, reload } = useFetch(
    (s) => (dest ? api.listPackages({ destination: slug, limit: 50 }, s) : Promise.resolve({ items: [] })),
    [slug]
  );
  if (!dest) return <NotFound what="destination" />;
  const items = data?.items || [];

  return (
    <>
      <SEO
        title={`${dest.name} Kerala tours`}
        description={`${dest.tagline}. ${dest.description}`.slice(0, 158)}
        image={dest.image.url}
        path={`/destinations/${dest.slug}`}
      />
      <section className="dest-hero">
        <SmartImage src={dest.image.url} alt={dest.image.alt} priority />
        <div className="hero-shade" />
        <div className="container dest-hero-text">
          <h1>{dest.name}</h1>
          <p>{dest.tagline}</p>
        </div>
      </section>
      <div className="kasavu-bar" aria-hidden="true" />

      <div className="container section detail-grid">
        <div>
          <nav className="crumbs" aria-label="Breadcrumb" style={{ paddingTop: 0 }}>
            <Link to="/destinations">Destinations</Link> / <span aria-current="page">{dest.name}</span>
          </nav>
          <h2>About {dest.name}</h2>
          <p>{dest.description}</p>
          <h3>Worth seeing</h3>
          <ul className="ticks">{dest.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </div>
        <aside className="facts">
          <dl>
            <dt>Region</dt><dd>{dest.region}</dd>
            <dt>Best time to visit</dt><dd>{dest.bestTime}</dd>
            <dt>Good for</dt><dd>{dest.idealFor}</dd>
          </dl>
          <Link to={`/packages?destination=${dest.slug}`} className="btn btn-accent" style={{ width: '100%' }}>
            View {dest.name} tours
          </Link>
        </aside>
      </div>

      <section className="section section-tint">
        <div className="container">
          <h2>Tours that visit {dest.name}</h2>
          {loading ? <CardSkeletons count={3} /> : error ? <ErrorState error={error} onRetry={reload} />
            : items.length === 0 ? (
              <EmptyState title={`Ask us for a custom ${dest.name} trip`}>
                <Link to="/contact" className="btn btn-accent">Plan a custom route</Link>
              </EmptyState>
            )
            : <div className="grid grid-cards">{items.map((p) => <PackageCard key={p.slug} pkg={p} />)}</div>}
        </div>
      </section>
    </>
  );
}
