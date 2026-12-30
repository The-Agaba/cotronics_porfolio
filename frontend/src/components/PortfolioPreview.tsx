import React from 'react';
import { PortfolioItem } from '../types/site';
import { FramedImage } from './FramedImage';

type Project = Pick<PortfolioItem, 'title' | 'summary' | 'projectType' | 'liveUrl' | 'mediaUrl' | 'previewImageUrl'>;

export function websiteLink(item: Project) {
  if (item.projectType === 'PRODUCT' || !item.liveUrl || !/^https?:\/\//i.test(item.liveUrl)) return null;
  try {
    const url = new URL(item.liveUrl);
    if (url.username || url.password || !url.hostname.includes('.')) return null;
    return url;
  } catch {
    return null;
  }
}

export function PortfolioPreview({ item, className = '', detail }: { item: Project; className?: string; detail?: boolean }) {
  const website = websiteLink(item);
  const image = (
    <FramedImage
      detail={detail}
      src={website ? item.previewImageUrl : item.mediaUrl}
      fallback={website ? item.mediaUrl : undefined}
      alt={item.title}
      website={!!website}
      preserveImage
    />
  );
  if (!website) return <div className={className}>{image}</div>;
  return (
    <a href={website.href} target="_blank" rel="noopener noreferrer" className={`project-link ${className}`}>
      {image}
      <span className="project-caption">
        <strong>{item.title}</strong>
        <span className="project-summary">{item.summary}</span>
        <span className="project-domain">{website.hostname} <i className="bi bi-box-arrow-up-right" aria-hidden="true" /></span>
      </span>
    </a>
  );
}
