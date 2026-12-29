import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import SEO from '../components/SEO.jsx';
import PackageCard from '../components/PackageCard.jsx';
import CustomSelect from '../components/CustomSelect.jsx';
import { CardSkeletons, ErrorState, EmptyState } from '../components/States.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { api } from '../api/client.js';
import destinations from '../data/destinations.json';
import { KERALA_CATEGORIES, KERALA_REGIONS } from '../data/siteConfig.js';

export default function Packages() {
  const [params, setParams] = useSearchParams();
  const get = (k) => params.get(k) || '';
  const [text, setText] = useState(get('q'));
  const setParam = (k, v) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      v ? n.set(k, v) : n.delete(k);
      return n;
    }, { replace: true });

  useEffect(() => {
    const t = setTimeout(() => setParam('q', text.trim()), 280);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line

  const query = {
    q: get('q'),
    region: get('region'),
    category: get('category'),
    duration: get('duration'),
    destination: get('destination'),
    featured: get('featured'),
    sort: get('sort') || 'featured',
    limit: 50,
  };
  const { data, loading, error, reload } = useFetch((s) => api.listPackages(query, s), [params.toString()]);
  const items = data?.items || [];
  const activeCount = ['q', 'region', 'category', 'duration', 'destination', 'featured'].filter((k) => get(k)).length;

  const select = (k, label, options) => (
    <div className="field">
      <label htmlFor={`flt-${k}`}>{label}</label>
      <CustomSelect id={`flt-${k}`} value={get(k)} onChange={(val) => setParam(k, val)} options={options} />
    </div>
  );

  const clearAll = () => {
    setText('');
    setParams({});
  };

  return (
    <>
      <SEO
        title="Kerala Tour Packages"
        description="Browse Kerala tour packages by region, destination, style and trip length, with full prices and upcoming dates."
      />
      <div className="page-head">
        <div className="container">
          <h1>Kerala tour packages</h1>
          <p>Filter by region, trip style or length. All prices are per person on a twin-sharing basis.</p>
        </div>
      </div>

      <div className="container section">
        <div className="chip-row" role="group" aria-label="Filter by Kerala region">
          <button
            type="button"
            className={`pill ${!get('region') ? 'active' : ''}`}
            aria-pressed={!get('region')}
            onClick={() => setParam('region', '')}
          >
            All Kerala
          </button>
          {KERALA_REGIONS.map((region) => (
            <button
              key={region}
              type="button"
              className={`pill ${get('region') === region ? 'active' : ''}`}
              aria-pressed={get('region') === region}
              onClick={() => setParam('region', get('region') === region ? '' : region)}
            >
              {region}
            </button>
          ))}
        </div>

        <div className="chip-row" role="group" aria-label="Filter by trip style">
          {KERALA_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill ${get('category') === cat ? 'active' : ''}`}
              aria-pressed={get('category') === cat}
              onClick={() => setParam('category', get('category') === cat ? '' : cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="field field-wide">
            <label htmlFor="flt-q">Search tours</label>
            <input
              id="flt-q"
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Alleppey, houseboat, Munnar, Ayurveda, Wayanad..."
            />
          </div>
          {select('destination', 'Destination', [['', 'All destinations'], ...destinations.map((d) => [d.slug, d.name])])}
          {select('duration', 'Duration', [['', 'Any length'], ['short', 'Up to 4 days'], ['medium', '5 to 7 days'], ['long', '8 days or more']])}
          {select('sort', 'Sort by', [['featured', 'Featured first'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['duration', 'Shortest first']])}
        </form>

        {data?.isFallback && (
          <p className="fallback-note" role="status">
            Showing the local Kerala tour list because the backend server is not connected.
          </p>
        )}

        <div className="result-bar">
          <p className="result-count" role="status" aria-live="polite">
            {loading ? 'Loading Kerala packages…' : `${data?.total ?? 0} package${data?.total === 1 ? '' : 's'}`}
          </p>
          {activeCount > 0 && (
            <button type="button" className="pill pill-clear" onClick={clearAll}>
              Clear filters ({activeCount})
            </button>
          )}
        </div>

        {loading ? <CardSkeletons /> : error ? <ErrorState error={error} onRetry={reload} title="We could not load packages" />
          : items.length === 0 ? (
            <EmptyState title="No packages match those filters">
              <button className="btn btn-ghost" onClick={clearAll}>Show all Kerala packages</button>
            </EmptyState>
          ) : <div className="grid grid-cards">{items.map((p) => <PackageCard key={p.slug} pkg={p} />)}</div>}
      </div>
    </>
  );
}
