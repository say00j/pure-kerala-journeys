// SAMPLE BUSINESS DETAILS. Replace with Pure Kerala Journeys' real information.
export const site = {
  name: 'Pure Kerala Journeys',
  tagline: 'Backwater, hill and coast tours run from Fort Kochi',
  url: import.meta.env.VITE_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : ''),
  phone: '+91 484 000 0000',
  phoneHref: 'tel:+914840000000',
  whatsappHref: 'https://wa.me/914840000000',
  email: 'hello@purekeralajourneys.example',
  address: 'Sample Office, Princess Street, Fort Kochi, Ernakulam 682001, Kerala, India',
  hours: 'Mon to Sun, 8:30 am to 8:00 pm IST',
  mapQuery: 'Fort Kochi, Kerala, India',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/' },
    { label: 'Facebook', href: 'https://www.facebook.com/' },
    { label: 'YouTube', href: 'https://www.youtube.com/' },
  ],
  showSampleNotice: true,
};

export const nav = [
  { to: '/packages', label: 'Tour Packages' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export const KERALA_REGIONS = ['Central Kerala', 'High Ranges', 'South Kerala', 'North Malabar'];

export const KERALA_CATEGORIES = [
  'Backwaters',
  'Hill Stations',
  'Beaches',
  'Ayurveda',
  'Wildlife',
  'Heritage',
  'Culture',
  'Adventure',
  'Honeymoon',
  'Family',
  'Luxury',
];

export const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const fmtDate = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(d).toLocaleDateString('en-IN', { timeZone: 'UTC', ...opts });
export const upcoming = (dates = []) => dates.map((d) => new Date(d)).filter((d) => d > new Date()).sort((a, b) => a - b);
