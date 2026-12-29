import SEO from '../components/SEO.jsx';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { site } from '../data/siteConfig.js';

export default function Contact() {
  return (
    <>
      <SEO
        title="Contact Us"
        description="Call, WhatsApp or send an enquiry to our Fort Kochi office to plan your Kerala trip. We reply within one working day."
      />
      <div className="page-head">
        <div className="container">
          <h1>Contact {site.name}</h1>
          <p>Call, WhatsApp or send your dates below. We reply within one working day.</p>
        </div>
      </div>

      <div className="container section cta-grid">
        <div>
          <h2>Send an enquiry</h2>
          <EnquiryForm idPrefix="contact" />
        </div>
        <div>
          <h2>Reach our Fort Kochi office</h2>
          <div className="direct-links" style={{ marginBottom: '1.2rem' }}>
            <a href={site.phoneHref} className="btn btn-palm btn-sm">Call {site.phone}</a>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-accent btn-sm">WhatsApp</a>
          </div>
          <address className="address">
            <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
            <p>{site.address}</p>
            <p>{site.hours}</p>
          </address>
          <ul className="plain inline-links">
            {site.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
          </ul>
          <div className="map">
            <iframe
              title={`Map of ${site.name} office in Fort Kochi`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&output=embed`}
            />
          </div>
        </div>
      </div>
    </>
  );
}
