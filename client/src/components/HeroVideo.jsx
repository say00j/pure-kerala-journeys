import { useEffect, useState } from 'react';

/**
 * Progressive-enhancement hero background video:
 * - Always renders the crisp poster image immediately (fast LCP, zero blank screen).
 * - Skips downloading video on Save-Data, slow connections (2g/slow-2g), or reduced-motion preference.
 * - Fades the muted, looping video in smoothly only after it can play.
 */
export default function HeroVideo({ poster, alt, mp4Src = '/videos/kerala-hero.mp4', webmSrc = '/videos/kerala-hero.webm' }) {
  const [shouldLoad, setShouldLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const conn = navigator.connection;
    const slow = conn && (conn.saveData || /2g/.test(conn.effectiveType || ''));
    if (reduced || slow) return;

    // Defer video fetch until after the page paints so the hero image & UI load first.
    const start = () => setShouldLoad(true);
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(start, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <img className="hero-img" src={poster} alt={alt} fetchPriority="high" decoding="async" />
      {shouldLoad && !failed && (
        <video
          className={`hero-video ${ready ? 'is-ready' : ''}`}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={poster}
          aria-hidden="true"
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
        >
          {webmSrc && <source src={webmSrc} type="video/webm" />}
          {mp4Src && <source src={mp4Src} type="video/mp4" />}
        </video>
      )}
    </>
  );
}
