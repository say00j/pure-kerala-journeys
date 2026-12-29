import { useEffect, useState } from 'react';

/** Lazy image that falls back to a tinted block if the URL fails, so layouts never break. */
export default function SmartImage({ src, alt, className = '', priority = false, ...rest }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (failed || !src) return <div role="img" aria-label={alt} className={`img-fallback ${className}`} />;
  return (
    <img
      src={src} alt={alt} className={className} decoding="async"
      loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : undefined}
      onError={() => setFailed(true)} {...rest}
    />
  );
}
