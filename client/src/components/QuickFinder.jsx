import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CustomSelect from './CustomSelect.jsx';
import destinations from '../data/destinations.json';

const QUICK_STYLES = ['Backwaters', 'Hill Stations', 'Beaches', 'Ayurveda', 'Wildlife', 'Honeymoon', 'Family'];

export default function QuickFinder() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [category, setCategory] = useState('');
  const [duration, setDuration] = useState('');

  function onSubmit(e) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (destination) q.set('destination', destination);
    if (category) q.set('category', category);
    if (duration) q.set('duration', duration);
    const qs = q.toString();
    navigate(qs ? `/packages?${qs}` : '/packages');
  }

  return (
    <section className="finder-card" aria-label="Quick Kerala tour finder">
      <form className="finder-grid" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="qf-dest">Where in Kerala?</label>
          <CustomSelect
            id="qf-dest"
            value={destination}
            onChange={setDestination}
            options={[['', 'All Kerala destinations'], ...destinations.map((d) => [d.slug, d.name])]}
          />
        </div>

        <div className="field">
          <label htmlFor="qf-cat">Trip style</label>
          <CustomSelect
            id="qf-cat"
            value={category}
            onChange={setCategory}
            options={[
              ['', 'Any experience'],
              ...QUICK_STYLES.map((c) => [c, c]),
              ['Heritage', 'Heritage'],
              ['Culture', 'Culture'],
              ['Adventure', 'Adventure'],
              ['Luxury', 'Luxury'],
            ]}
          />
        </div>

        <div className="field">
          <label htmlFor="qf-dur">Duration</label>
          <CustomSelect
            id="qf-dur"
            value={duration}
            onChange={setDuration}
            options={[
              ['', 'Any length'],
              ['short', 'Short escape (up to 4 days)'],
              ['medium', 'Classic (5 to 7 days)'],
              ['long', 'Extended (8+ days)'],
            ]}
          />
        </div>

        <button type="submit" className="btn btn-accent">Find Kerala tours</button>
      </form>

      <div className="finder-chips" aria-label="Popular Kerala styles">
        <span className="finder-chips-label">Quick filters:</span>
        {QUICK_STYLES.map((style) => (
          <Link key={style} to={`/packages?category=${encodeURIComponent(style)}`} className="pill">
            {style}
          </Link>
        ))}
      </div>
    </section>
  );
}
