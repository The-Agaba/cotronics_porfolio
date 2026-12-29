import React from 'react';

export function portraitUrl(url?: string) {
  return !url || /(?:\/placeholders\/|placeholder-(?:team|testimonial))/i.test(url) ? '/person.svg' : url;
}

export function Portrait({ src, alt, className }: {src?: string; alt: string; className?: string}) {
  return <img src={portraitUrl(src)} className={className} loading="lazy" alt={alt}
    onError={({ currentTarget }) => {
      if (currentTarget.getAttribute('src') !== '/person.svg') currentTarget.src = '/person.svg';
    }} />;
}
