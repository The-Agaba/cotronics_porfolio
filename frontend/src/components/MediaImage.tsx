import React, { useState } from 'react';
import manifest from '../media-manifest.json';

type Variants = (string | number)[][];
const assets: Record<string, Variants> = manifest;

// Older deployments can still return the original template URLs during rollout.
function localSource(src?: string) {
  return src?.replace(/^https:\/\/cutesolution\.com\/html\/techvio\/assets\/img\/(choose-[12]|contact)\.(?:png|jpg)$/, '/api/public/media/seed/artwork/$1.webp');
}

function displayFiles(src: string): Variants | undefined {
  if (Object.prototype.hasOwnProperty.call(assets, src)) return assets[src];
  const match = /^\/api\/public\/media\/uploads\/[a-f0-9-]+\.([sr])(\d+)\.(?:jpg|png)$/.exec(src);
  if (match) return [[480, src + '.small.webp'], [Number(match[2]), match[1] === 'r' ? src + '.large.webp' : src]];
}

export function optimizedUrl(src: string) {
  const variants = displayFiles(src);
  return variants ? String(variants[variants.length - 1][1]) : src;
}

type Props = React.ImgHTMLAttributes<HTMLImageElement>;
const card = '(min-width: 1400px) 420px, (min-width: 992px) 33vw, (min-width: 768px) 50vw, 100vw';

// Keep the CMS URL as the fallback so existing media and future uploads still work.
export function MediaImage({ src: source, onError, sizes = card, loading = 'lazy', ...rest }: Props) {
  const src = localSource(source);
  const [failed, setFailed] = useState<string>();
  const variants = src && src !== failed ? displayFiles(src) : undefined;
  const srcSet = variants && variants.length > 1
    ? variants.map(([width, url]) => `${url} ${width}w`).join(', ')
    : undefined;
  return <img decoding="async" loading={loading} {...rest}
    sizes={srcSet ? sizes : undefined} srcSet={srcSet}
    src={variants && src ? optimizedUrl(src) : src}
    onError={event => {
      if (variants) setFailed(src);
      else onError?.(event);
    }} />;
}
