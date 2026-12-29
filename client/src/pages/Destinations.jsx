import { useState } from 'react';
import SEO from '../components/SEO.jsx';
import DestinationCard from '../components/DestinationCard.jsx';
import destinations from '../data/destinations.json';
import { KERALA_REGIONS } from '../data/siteConfig.js';

export default function Destinations() {
  const [selected, setSelected] = useState('All');
  const regionsToShow = selected === 'All' ? KERALA_REGIONS : [selected];

  return (
    <>
      <SEO
        title="Kerala Destinations"
        description="Explore Alleppey, Munnar, Fort Kochi, Thekkady, Wayanad, Varkala & Kovalam, Kumarakom and Bekal with the best months to visit."
      />
      <div className="page-head">
        <div className="container">
          <h1>Kerala destinations</h1>
          <p>Eight places across Kerala, grouped by region with the best months to go.</p>
        </div>
      </div>

      <div className="container section-tight">
        <div className="chip-row" role="group" aria-label="Filter destinations by Kerala region" style={{ marginBottom: 0 }}>
          <button
            type="button"
            className={`pill ${selected === 'All' ? 'active' : ''}`}
            aria-pressed={selected === 'All'}
            onClick={() => setSelected('All')}
          >
            All Regions ({destinations.length})
          </button>
          {KERALA_REGIONS.map((region) => (
            <button
              key={region}
              type="button"
              className={`pill ${selected === region ? 'active' : ''}`}
              aria-pressed={selected === region}
              onClick={() => setSelected(region)}
            >
              {region} ({destinations.filter((d) => d.region === region).length})
            </button>
          ))}
        </div>
      </div>

      {regionsToShow.map((region) => {
        const list = destinations.filter((d) => d.region === region);
        if (!list.length) return null;
        return (
          <section key={region} className="section container" style={{ paddingTop: '1.25rem' }} aria-labelledby={`r-${region}`}>
            <h2 id={`r-${region}`}>{region}</h2>
            <div className="grid grid-cards">
              {list.map((d) => <DestinationCard key={d.slug} dest={d} />)}
            </div>
          </section>
        );
      })}
    </>
  );
}
