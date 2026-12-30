import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { PortfolioCategory } from '../types/site';
import { FramedImage } from '../components/FramedImage';

interface Media { id: number; originalFilename: string; mimeType: string; publicUrl: string }
interface Props {
  value: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
  media: Media[];
}

export function PortfolioFields({ value, onChange, media }: Props) {
  const website = value.projectType === 'WEBSITE';
  const { data: categories = [] } = useQuery({
    queryKey: ['portfolio-categories'],
    queryFn: () => apiFetch<PortfolioCategory[]>('/api/admin/content/portfolio-categories'),
  });
  const [query, setQuery] = useState('');
  const { data: matches } = useQuery({
    queryKey: ['admin-media-picker', query],
    queryFn: () => apiFetch<{ items: Media[] }>(`/api/admin/media?q=${encodeURIComponent(query)}&size=100`),
    enabled: Boolean(query),
  });
  const options = (query ? matches?.items || [] : media).filter(m => m.mimeType.startsWith('image/'));
  const selected = [...media, ...options].find(m => m.id === value.mediaId);
  return (
    <div className="portfolio-fields mb-3">
      <fieldset>
        <legend className="form-label">What are you adding?</legend>
        <div className="project-options">
          {(['PRODUCT', 'WEBSITE'] as const).map(type => (
            <label key={type}>
              <input type="radio" name="projectType" checked={value.projectType === type}
                onChange={() => onChange({ ...value, projectType: type })} />
              <i className={`bi bi-${type === 'PRODUCT' ? 'box-seam' : 'globe2'}`} aria-hidden="true" />
              {type === 'PRODUCT' ? 'Product' : 'Website'}
            </label>
          ))}
        </div>
      </fieldset>
      {website && (
        <div>
          <label className="form-label" htmlFor="project-url">Website address *</label>
          <input type="url" inputMode="url" id="project-url" required maxLength={500} className="form-control"
            placeholder="https://example.com" value={value.liveUrl || ''} autoCapitalize="off" spellCheck={false}
            onChange={e => onChange({ ...value, liveUrl: e.target.value, previewImageUrl: null })} />
          <small>The site’s sharing image is fetched on save. If it is missing or shows the wrong content, choose your own landing page screenshot.</small>
          <label className="d-block mt-2"><input type="checkbox" className="form-check-input me-2" checked={!!value.useScreenshot}
            onChange={e=>onChange({...value,useScreenshot:e.target.checked})}/>Use my screenshot as the website preview</label>
        </div>
      )}
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="project-category">Category</label>
          <select id="project-category" className="form-select" value={value.categoryId || ''}
            onChange={e => onChange({ ...value, categoryId: Number(e.target.value) || null })}>
            <option value="">Uncategorized</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="project-cover">{website ? value.useScreenshot ? 'Landing page screenshot *' : 'Backup cover (optional)' : 'Product image *'}</label>
          {media.length >= 100 && <input type="search" className="form-control mb-2" placeholder="Search all images"
            aria-label="Search all images" value={query} onChange={e => setQuery(e.target.value)} />}
          <select id="project-cover" required={!website||!!value.useScreenshot} className="form-select" value={value.mediaId || ''}
            onChange={e => onChange({ ...value, mediaId: Number(e.target.value) || null })}>
            <option value="">{website ? 'No backup cover' : 'Choose from media library'}</option>
            {value.mediaId && !options.some(m => m.id === value.mediaId) &&
              <option value={value.mediaId}>{selected?.originalFilename || 'Current cover'}</option>}
            {options.map(m => <option key={m.id} value={m.id}>{m.originalFilename}</option>)}
          </select>
          {(selected || (website && value.previewImageUrl)) &&
            <FramedImage src={website && !value.useScreenshot ? value.previewImageUrl : selected?.publicUrl}
              fallback={selected?.publicUrl} alt="Preview of project cover" preserveImage />}
        </div>
      </div>
    </div>
  );
}
