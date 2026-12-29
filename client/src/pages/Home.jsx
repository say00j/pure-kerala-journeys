import { Link } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import SmartImage from '../components/SmartImage.jsx';
import HeroVideo from '../components/HeroVideo.jsx';
import QuickFinder from '../components/QuickFinder.jsx';
import PackageCard from '../components/PackageCard.jsx';
import DestinationCard from '../components/DestinationCard.jsx';
import DepartureBoard from '../components/DepartureBoard.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { CardSkeletons, ErrorState, EmptyState } from '../components/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../api/client.js';
import destinations from '../data/destinations.json';
import { reasons, experiences, testimonials } from '../data/content.js';
import { site } from '../data/siteConfig.js';

const heroDest = destinations[0];
const org = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  name: site.name,
  url: site.url,
  telephone: site.phone,
  email: site.email,
  areaServed: 'Kerala, India',
  address: { '@type': 'PostalAddress', streetAddress: site.address },
};

export default function Home() {
  const { data, loading, error, reload } = useFetch((signal) => api.listPackages({ limit: 50 }, signal), []);
  const all = data?.items || [];
  const popular = all.filter((p) => p.featured).slice(0, 6);

  return (
    <>
      <SEO
        description="Local Kerala tour operator in Fort Kochi running private and small-group routes through Alleppey, Munnar, Wayanad, Varkala and Kumarakom."
        image={heroDest.image.url}
        path="/"
        jsonLd={org}
      />

      <section className="hero">
        <HeroVideo poster={heroDest.image.url} alt={heroDest.image.alt} />
        <div className="hero-shade" />
        <div className="container hero-inner">
          <h1>Private and small-group tours across Kerala</h1>
          <p className="hero-sub">
            Houseboats in Alleppey, tea estates in Munnar, rainforest trails in Wayanad and coastal stays from Fort Kochi to Kovalam, run by our team in Kochi.
          </p>
          <div className="hero-actions">
            <Link to="/packages" className="btn btn-accent">Browse Kerala tours</Link>
            <Link to="/destinations" className="btn btn-light">See all 8 destinations</Link>
          </div>
        </div>
      </section>
      <div className="kasavu-bar" aria-hidden="true" />

      <div className="container finder-wrap">
        <QuickFinder />
      </div>

      <section className="section container">
        <div className="section-head">
          <h2>Where we run trips</h2>
          <Link to="/destinations" className="link-text">See all 8 destinations</Link>
        </div>
        <div className="dest-grid">
          {destinations.slice(0, 5).map((d, i) => <DestinationCard key={d.slug} dest={d} large={i === 0} />)}
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <div className="section-head">
            <h2>Most booked Kerala tours</h2>
            <Link to="/packages" className="link-text">See all {all.length || 10} packages</Link>
          </div>
          {loading ? <CardSkeletons count={3} /> : error ? <ErrorState error={error} onRetry={reload} title="We could not load packages" />
            : popular.length === 0 ? <EmptyState title="No featured packages yet">Browse all packages instead.</EmptyState>
            : <div className="grid grid-cards">{popular.map((p) => <PackageCard key={p.slug} pkg={p} />)}</div>}
        </div>
      </section>

      <section className="section container">
        {loading ? <div className="board skeleton board-skel" aria-hidden="true" /> : !error && <DepartureBoard packages={all} />}
      </section>

      <section className="section section-dark">
        <div className="container">
          <h2>Browse tours by interest</h2>
          <ul className="plain exp-list">
            {experiences.map((e) => (
              <li key={e.category}>
                <Link to={`/packages?category=${encodeURIComponent(e.category)}`}>
                  <strong>{e.label}</strong>
                  <span>{e.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section container">
        <h2>Why travellers book with us</h2>
        <div className="reasons">
          {reasons.map((r) => (
            <div key={r.title} className="reason">
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <h2>Notes from past guests</h2>
          <div className="grid grid-3">
            {testimonials.map((t) => (
              <figure key={t.who} className="quote">
                <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption><strong>{t.who}</strong><br />{t.trip}<br /><em className="sample-tag">Sample testimonial</em></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section container cta-grid">
        <div>
          <h2>Ask our Kochi office to build a route</h2>
          <p>Send rough dates, group size and the places you want to see. We reply within one working day with hotels, driving times and full prices.</p>
          <div className="direct-links">
            <a href={site.phoneHref} className="btn btn-palm btn-sm">Call {site.phone}</a>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">WhatsApp</a>
          </div>
          <p className="meta" style={{ marginTop: '1rem' }}><a href={`mailto:${site.email}`}>{site.email}</a> · {site.hours}</p>
        </div>
        <EnquiryForm idPrefix="home" />
      </section>
    </>
  );
}
