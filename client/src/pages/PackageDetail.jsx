import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import SmartImage from '../components/SmartImage.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { PageLoading, ErrorState } from '../components/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../api/client.js';
import { fmtDate, money, upcoming, site } from '../data/siteConfig.js';
import NotFound from './NotFound.jsx';

const BOOKING_FAQS = [
  {
    q: 'Do I have to pay online today?',
    a: 'No. Sending a seat request reserves nothing and charges nothing. We confirm hotel and houseboat availability first, then send payment details for a small deposit.',
  },
  {
    q: 'Can we change the dates or make this private?',
    a: 'Yes. Mention your preferred dates or group size in the notes field and our Kochi office will quote a private departure.',
  },
  {
    q: 'What is the cancellation policy?',
    a: 'Free date change or cancellation up to 15 days before departure. Within 15 days, only non-refundable hotel or boat charges apply.',
  },
  {
    q: 'Are vegetarian or Jain meals available?',
    a: 'Yes. All partner hotels and houseboat cooks can prepare vegetarian, vegan or Jain meals if you let us know before travel.',
  },
];

export default function PackageDetail() {
  const { slug } = useParams();
  const { data: pkg, loading, error, reload } = useFetch((s) => api.getPackage(slug, s), [slug]);
  const [shot, setShot] = useState(0);
  const [tab, setTab] = useState('book');
  const [chosenDate, setChosenDate] = useState('');

  if (loading) return <PageLoading />;
  if (error?.status === 404) return <NotFound what="package" />;
  if (error) return <div className="container section"><ErrorState error={error} onRetry={reload} title="We could not load this package" /></div>;

  const gallery = pkg.gallery?.length ? pkg.gallery : [pkg.heroImage];
  const dates = upcoming(pkg.departureDates);
  const dest = pkg.destinationSlug;
  const activeDate = chosenDate || (dates[0] ? dates[0].toISOString().slice(0, 10) : '');

  const pickDate = (iso) => {
    setChosenDate(iso);
    setTab('book');
    document.getElementById('booking-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <SEO
        title={pkg.title}
        description={pkg.summary}
        image={pkg.heroImage?.url}
        path={`/packages/${pkg.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: pkg.title,
          description: pkg.summary,
          image: pkg.heroImage?.url,
          url: `${site.url}/packages/${pkg.slug}`,
          offers: { '@type': 'Offer', price: pkg.priceInr, priceCurrency: 'INR', url: `${site.url}/packages/${pkg.slug}` },
        }}
      />
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/packages">Kerala Packages</Link> / <Link to={`/destinations/${dest}`}>{pkg.destinationName}</Link> / <span aria-current="page">{pkg.title}</span>
        </nav>

        <h1 className="detail-title">{pkg.title}</h1>
        <p className="meta">
          {pkg.destinationName}, {pkg.region} · {pkg.durationDays} days, {pkg.durationNights} nights · {pkg.difficulty} · {pkg.groupSize}
        </p>

        <div className="mobile-book-bar">
          <a href="#booking-panel" className="btn btn-accent">From {money(pkg.priceInr)}: Request a seat</a>
          <a href={site.phoneHref} className="btn btn-ghost">Call Desk</a>
        </div>

        <nav className="jump-nav" aria-label="Jump to section">
          <a href="#overview">Overview</a>
          <a href="#highlights">Highlights</a>
          <a href="#itinerary">Itinerary</a>
          <a href="#included">Included</a>
          <a href="#dates">Dates</a>
          <a href="#faqs">Before you book</a>
          <a href="#booking-panel">Book / Enquire</a>
        </nav>

        <div className="detail-grid">
          <div className="detail-main">
            <div className="gallery">
              <SmartImage className="gallery-main" src={gallery[shot]?.url} alt={gallery[shot]?.alt} priority />
              {gallery.length > 1 && (
                <ul className="plain thumbs" aria-label="Photo gallery">
                  {gallery.map((g, i) => (
                    <li key={i}>
                      <button type="button" onClick={() => setShot(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === shot}>
                        <SmartImage src={g.url} alt="" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <section id="overview"><h2>Overview</h2><p>{pkg.description}</p></section>
            <section id="highlights"><h2>Highlights</h2><ul className="ticks">{pkg.highlights.map((h) => <li key={h}>{h}</li>)}</ul></section>
            <section id="itinerary">
              <h2>Day-by-day itinerary</h2>
              <div className="itinerary">
                {pkg.itinerary.map((d, i) => (
                  <details key={i} open={i === 0}>
                    <summary><span className="day">{d.dayLabel}</span> {d.title}</summary>
                    <p>{d.description}</p>
                  </details>
                ))}
              </div>
            </section>
            <section id="included" className="two-col">
              <div><h2>Included</h2><ul className="ticks">{pkg.inclusions.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div><h2>Not included</h2><ul className="crosses">{pkg.exclusions.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </section>
            <section id="dates">
              <h2>Upcoming departure dates</h2>
              <p className="meta">Tap a date below to pre-select it in the booking form.</p>
              {dates.length ? (
                <ul className="plain date-list">
                  {dates.map((d) => {
                    const iso = d.toISOString().slice(0, 10);
                    const isSelected = activeDate === iso;
                    return (
                      <li key={iso}>
                        <button
                          type="button"
                          className={`date-btn ${isSelected ? 'active' : ''}`}
                          aria-pressed={isSelected}
                          onClick={() => pickDate(iso)}
                        >
                          {fmtDate(d, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : <p>No fixed dates open right now. Send an enquiry and we will set up dates for your group.</p>}
            </section>

            <section id="faqs">
              <h2>Before you book</h2>
              <div className="itinerary">
                {BOOKING_FAQS.map((item, i) => (
                  <details key={item.q} open={i === 0}>
                    <summary>{item.q}</summary>
                    <p className="faq-a">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside id="booking-panel" className="booking-panel" aria-label="Book or enquire">
            <p className="price big"><small>From</small> {money(pkg.priceInr)} <small>per person</small></p>
            <p className="meta" style={{ marginBottom: '.75rem' }}>
              {dates[0] ? `Next date: ${fmtDate(dates[0], { day: 'numeric', month: 'short' })}. ` : ''}
              No payment charged online.
            </p>
            <div className="tabs" role="tablist">
              <button type="button" role="tab" id="tab-book" aria-selected={tab === 'book'} aria-controls="panel-form" onClick={() => setTab('book')} disabled={!dates.length}>Request a seat</button>
              <button type="button" role="tab" id="tab-enq" aria-selected={tab === 'enq' || !dates.length} aria-controls="panel-form" onClick={() => setTab('enq')}>Ask a question</button>
            </div>
            <div id="panel-form" role="tabpanel" aria-labelledby={tab === 'book' ? 'tab-book' : 'tab-enq'}>
              {tab === 'book' && dates.length ? (
                <EnquiryForm
                  key="b"
                  mode="booking"
                  idPrefix="bk"
                  packageSlug={pkg.slug}
                  priceInr={pkg.priceInr}
                  departures={dates}
                  selectedDate={activeDate}
                />
              ) : (
                <EnquiryForm key="e" idPrefix="enq" packageSlug={pkg.slug} packageTitle={pkg.title} />
              )}
            </div>
            <div className="booking-help">
              Questions? Call <a href={site.phoneHref}>{site.phone}</a> or <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
