import destinations from './destinations.json';
import rawPackages from './packages.json';

const destBySlug = new Map(destinations.map((d) => [d.slug, d]));

const BASE_IN = [
  'Hotels, resorts or heritage stays on twin-sharing basis',
  'Daily Kerala breakfast and meals listed in the itinerary',
  'Private AC car with local Kerala driver',
  'Sightseeing, tolls, parking and entry fees listed',
  'Direct coordinator phone support in Kochi',
  'Airport or railway station pickup and drop-off',
];

const EX_IN = [
  'Flights or trains to and from Kerala',
  'Lunches and dinners not listed in the itinerary',
  'Personal expenses, tips and travel insurance',
  'Camera fees and optional add-on activities',
];

const buildDates = (startInDays = 10, everyDays = 21, count = 6) =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() + startInDays + i * everyDays);
    return d.toISOString();
  });

export const fallbackPackages = rawPackages.map((r) => {
  const d = destBySlug.get(r.destinationSlug);
  const gallerySlugs = r.gallerySlugs?.length ? r.gallerySlugs : [r.destinationSlug];
  const gallery = gallerySlugs
    .map((slug) => destBySlug.get(slug))
    .filter(Boolean)
    .map((item) => ({ url: item.image.url, alt: item.image.alt }));

  return {
    slug: r.slug,
    title: r.title,
    destinationSlug: d.slug,
    destinationName: d.name,
    country: d.country,
    region: d.region,
    categories: r.categories,
    priceInr: r.priceInr,
    durationDays: r.durationDays,
    durationNights: r.durationDays - 1,
    summary: r.summary,
    description: r.description,
    highlights: r.highlights,
    itinerary: r.itinerary,
    inclusions: [...BASE_IN, ...(r.extraInclusions || [])],
    exclusions: EX_IN,
    heroImage: { url: d.image.url, alt: `${r.title}: ${d.image.alt}` },
    gallery,
    departureDates: buildDates(r.startInDays, r.everyDays, r.departureCount),
    groupSize: r.groupSize,
    difficulty: r.difficulty,
    featured: r.featured,
    isSample: true,
  };
});

export function filterFallbackPackages(params = {}) {
  let items = [...fallbackPackages];
  if (params.destination) items = items.filter((p) => p.destinationSlug === params.destination);
  if (params.region) items = items.filter((p) => p.region === params.region);
  if (params.category) items = items.filter((p) => p.categories.includes(params.category));
  if (params.featured) items = items.filter((p) => p.featured);
  if (params.duration === 'short') items = items.filter((p) => p.durationDays <= 4);
  if (params.duration === 'medium') items = items.filter((p) => p.durationDays >= 5 && p.durationDays <= 7);
  if (params.duration === 'long') items = items.filter((p) => p.durationDays >= 8);
  if (params.q) {
    const rx = new RegExp(params.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    items = items.filter((p) => rx.test(p.title) || rx.test(p.destinationName) || rx.test(p.summary) || rx.test(p.region));
  }
  const sort = params.sort || 'featured';
  if (sort === 'price-asc') items.sort((a, b) => a.priceInr - b.priceInr);
  else if (sort === 'price-desc') items.sort((a, b) => b.priceInr - a.priceInr);
  else if (sort === 'duration') items.sort((a, b) => a.durationDays - b.durationDays);
  else items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.priceInr - b.priceInr);

  const total = items.length;
  const limit = Number(params.limit) || 24;
  return { items: items.slice(0, limit), total, isFallback: true };
}
