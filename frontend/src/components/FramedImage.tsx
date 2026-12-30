import React, { useState } from 'react';
import { MediaImage } from './MediaImage';

interface ImageProps {
  src?: string;
  fallback?: string;
  alt: string;
  preserveImage?: boolean;
  website?: boolean;
  detail?: boolean;
}

function safeImage(value?: string): value is string {
  return !!value && /^(?:\/(?![\\/])|https?:\/\/)/i.test(value);
}

// Both the image and the frame have intrinsic ratios. Only add a backdrop
// when fitting the entire image would expose unused space.
export function FramedImage(props: ImageProps) {
  return <Frame key={JSON.stringify([props.src, props.fallback])} {...props} />;
}

function Frame({ src, fallback, alt, preserveImage, website, detail }: ImageProps) {
  const sizes = detail ? '(min-width: 1100px) 960px, 100vw' : undefined;
  const images = [...new Set([src, fallback].filter(safeImage))];
  const [index, setIndex] = useState(0);
  const [ratio, setRatio] = useState(0);
  const url = images[index];
  const relative = ratio / (16 / 9);
  // A small crop works for photos, but keep all text in shared website graphics.
  const contain = ratio > 0 && Math.min(relative, 1 / relative) < (preserveImage ? 0.995 : 0.75);

  return (
    <span className="media-frame">
      {contain && url && (
        <MediaImage src={url} sizes={sizes} alt="" aria-hidden="true" referrerPolicy="no-referrer" className="media-backdrop" />
      )}
      {url ? (
        <MediaImage
          key={url}
          className="media-subject"
          src={url}
          alt={alt}
          referrerPolicy="no-referrer"
          sizes={sizes}
          loading={detail ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectFit: contain ? 'contain' : 'cover' }}
          onLoad={({ currentTarget }) => setRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)}
          onError={() => { setRatio(0); setIndex(index + 1); }}
        />
      ) : (
        <span className="media-unavailable">
          <i className="bi bi-image" aria-hidden="true" /> {website ? 'Website preview unavailable' : <span className="visually-hidden">{alt}</span>}
        </span>
      )}
    </span>
  );
}
