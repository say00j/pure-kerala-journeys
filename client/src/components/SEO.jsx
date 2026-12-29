import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { site } from '../data/siteConfig.js';

export default function SEO({ title, description, image, path, jsonLd }) {
  // Remove the tags the server pre-rendered; Helmet takes over once React is running.
  useEffect(() => { document.querySelectorAll('[data-ssr]').forEach((n) => n.remove()); }, []);
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name}: Kerala Tours, Houseboats & Hill Stations`;
  const url = site.url + (path ?? window.location.pathname);
  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}
