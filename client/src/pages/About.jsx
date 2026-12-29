import { Link } from 'react-router-dom';
import SEO from '../components/SEO.jsx';
import { team, reasons } from '../data/content.js';
import { site } from '../data/siteConfig.js';

export default function About() {
  return (
    <>
      <SEO title="About us" description={`Meet the team behind ${site.name} and see how we plan trips: local partners, honest pricing and on-trip support.`} />
      <div className="page-head"><div className="container"><h1>About {site.name}</h1><p>We plan small-group trips for people who would rather see a place than tick it off.</p></div></div>
      <section className="section container prose">
        <h2>Who we are</h2>
        <p>{site.name} is an independent travel agency based in Bengaluru. We design each itinerary ourselves, book with partners we know, and send a tour manager on every departure.</p>
        <div className="two-col">
          <div><h2>Mission</h2><p>Make well-planned travel easy to book and easy to trust, with prices and plans you can read before you pay.</p></div>
          <div><h2>Vision</h2><p>A travel agency whose guests come back, and bring friends, because nothing went wrong that we could have prevented.</p></div>
        </div>
      </section>
      <section className="section section-tint">
        <div className="container">
          <h2>Why you can trust us</h2>
          <div className="reasons">{reasons.map((r) => <div key={r.title} className="reason"><h3>{r.title}</h3><p>{r.text}</p></div>)}</div>
        </div>
      </section>
      <section className="section container">
        <h2>The team</h2>
        <div className="grid grid-4">
          {team.map((m) => (
            <article key={m.name} className="person">
              <div className="avatar" aria-hidden="true">{m.name.split(' ').map((w) => w[0]).join('')}</div>
              <h3>{m.name}</h3><p className="meta">{m.role}</p><p>{m.bio}</p>
            </article>
          ))}
        </div>
        <p className="meta sample-tag">Sample team profiles. Replace with your own.</p>
        <p><Link to="/contact" className="btn btn-accent">Talk to a planner</Link></p>
      </section>
    </>
  );
}
