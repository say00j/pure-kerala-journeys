// SAMPLE DATA ONLY. Every record produced here is flagged isSample: true.
// Reads from client/src/data/destinations.json and client/src/data/packages.json so both stay in sync.
import fs from 'node:fs';

const destinations = JSON.parse(fs.readFileSync(new URL('../../../client/src/data/destinations.json', import.meta.url), 'utf8'));
const rawPackages = JSON.parse(fs.readFileSync(new URL('../../../client/src/data/packages.json', import.meta.url), 'utf8'));
const dest = (slug) => destinations.find((d) => d.slug === slug);

const dates = (startInDays, every = 21, n = 6) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() + startInDays + i * every);
    return d;
  });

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

export const samplePackages = rawPackages.map((r) => {
  const d = dest(r.destinationSlug);
  const gallerySlugs = r.gallerySlugs?.length ? r.gallerySlugs : [r.destinationSlug];
  const gallery = gallerySlugs
    .map((slug) => dest(slug))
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
    departureDates: dates(r.startInDays || 10, r.everyDays || 21, r.departureCount || 6),
    groupSize: r.groupSize,
    difficulty: r.difficulty,
    featured: r.featured,
    isPublished: true,
    isSample: true,
  };
});

// Clearly fake contact records, used only to show what the admin enquiry list looks like.
export const sampleEnquiries = [
  {
    name: 'SAMPLE Enquiry One',
    email: 'sample-one@example.invalid',
    packageSlug: 'classic-kerala-backwaters-and-hills',
    travelers: 2,
    message: 'SAMPLE RECORD: asking about a private deluxe houseboat upgrade in Alleppey for our anniversary.',
  },
  {
    name: 'SAMPLE Enquiry Two',
    email: 'sample-two@example.invalid',
    packageSlug: 'kumarakom-ayurveda-lagoon-stay',
    travelers: 2,
    message: 'SAMPLE RECORD: asking whether physician-led Ayurvedic meals can be customised as vegetarian.',
  },
];
