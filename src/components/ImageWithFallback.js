import React, { useState } from 'react';

export default function ImageWithFallback({ src, fallback, alt, className, style }) {
  const [errored, setErrored] = useState(false);
  const effectiveSrc = errored ? fallback : src;

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      className={className}
      style={style}
      onError={() => setErrored(true)}
    />
  );
}