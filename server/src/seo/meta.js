import fs from 'node:fs';
import { db } from '../config/db.js';
import { env } from '../config/env.js';

export const destinations = JSON.parse(
  fs.readFileSync(new URL('../../../client/src/data/destinations.json', import.meta.url), 'utf8')
);

const PAGES = {
  '/': {
    title: `${env.siteName}: Kerala Tours, Houseboats & Hill Stations`,
    description: 'Local Kerala tour operator in Fort Kochi running private and small-group routes through Alleppey, Munnar, Wayanad, Varkala and Kumarakom.',
  },
  '/packages': {
    title: `Kerala Tour Packages | ${env.siteName}`,
    description: 'Browse Kerala tour packages by region, style, length and destination, with full prices, itineraries and upcoming dates.',
  },
  '/destinations': {
    title: `Kerala Destinations | ${env.siteName}`,
    description: 'Discover Alleppey, Munnar, Fort Kochi, Thekkady, Wayanad, Varkala, Kumarakom and Bekal with the best months to visit.',
  },
  '/about': {
    title: `About Us | ${env.siteName}`,
    description: 'Meet the Kerala-based team behind Pure Kerala Journeys: local partners, honest pricing and dedicated hosts across God’s Own Country.',
  },
  '/contact': {
    title: `Contact Us | ${env.siteName}`,
    description: 'Send an enquiry or call our Kochi travel planners to build your ideal Kerala itinerary. We reply within one working day.',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n = 160) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);

/** Returns head metadata for a known route, or null when the route does not exist. */
export async function metaFor(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (PAGES[path]) return { ...PAGES[path], path };

  const pm = path.match(/^\/packages\/([a-z0-9-]+)$/);
  if (pm) {
    const doc = await db().collection('packages').doc(pm[1]).get();
    if (!doc.exists || !doc.data().isPublished) return null;
    const p = doc.data();
    return {
      path,
      title: `${p.title} | ${env.siteName}`,
      description: clip(p.summary),
      image: p.heroImage?.url,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'TouristTrip',
        name: p.title,
        description: p.summary,
        image: p.heroImage?.url,
        url: env.siteUrl + path,
        offers: { '@type': 'Offer', price: p.priceInr, priceCurrency: 'INR', url: env.siteUrl + path },
      },
    };
  }
  const dm = path.match(/^\/destinations\/([a-z0-9-]+)$/);
  if (dm) {
    const d = destinations.find((x) => x.slug === dm[1]);
    if (!d) return null;
    return { path, title: `${d.name} tour packages | ${env.siteName}`, description: clip(d.tagline + ' ' + d.description), image: d.image.url };
  }
  return null;
}

export function injectHead(html, meta) {
  const url = env.siteUrl + meta.path;
  const tags = [
    `<meta name="description" content="${esc(meta.description)}" data-ssr>`,
    `<link rel="canonical" href="${esc(url)}" data-ssr>`,
    `<meta property="og:site_name" content="${esc(env.siteName)}" data-ssr>`,
    `<meta property="og:type" content="website" data-ssr>`,
    `<meta property="og:title" content="${esc(meta.title)}" data-ssr>`,
    `<meta property="og:description" content="${esc(meta.description)}" data-ssr>`,
    `<meta property="og:url" content="${esc(url)}" data-ssr>`,
    meta.image ? `<meta property="og:image" content="${esc(meta.image)}" data-ssr>` : '',
    `<meta name="twitter:card" content="summary_large_image" data-ssr>`,
    meta.jsonLd ? `<script type="application/ld+json" data-ssr>${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n    ');
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace('<!--SEO_HEAD-->', tags);
}
