import { Link } from 'react-router-dom';
import { KERALA_REGIONS, nav, site } from '../data/siteConfig.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="kasavu-bar" aria-hidden="true" />
      <div className="container footer-grid" style={{ paddingTop: '2.6rem' }}>
        <div>
          <p className="brand-foot">{site.name}</p>
          <p>{site.tagline}.</p>
          <p className="muted-on-dark">{site.address}</p>
        </div>

        <nav aria-label="Footer quick links">
          <h2 className="foot-h">Pages</h2>
          <ul className="plain">
            {nav.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
            <li><Link to="/packages?category=Backwaters">Backwater Houseboats</Link></li>
            <li><Link to="/packages?category=Ayurveda">Ayurveda Retreats</Link></li>
          </ul>
        </nav>

        <nav aria-label="Kerala regions">
          <h2 className="foot-h">Kerala Regions</h2>
          <ul className="plain">
            {KERALA_REGIONS.map((region) => (
              <li key={region}><Link to={`/packages?region=${encodeURIComponent(region)}`}>{region}</Link></li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="foot-h">Talk to Our Kochi Desk</h2>
          <ul className="plain">
            <li><a href={site.phoneHref}>{site.phone}</a></li>
            <li><a href={site.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp Support</a></li>
            <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li className="muted-on-dark">{site.hours}</li>
          </ul>
        </div>
      </div>

      <div className="container foot-base">
        <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
        {site.showSampleNotice && <span>Sample content: packages, prices, team and testimonials are placeholders.</span>}
      </div>
    </footer>
  );
}
