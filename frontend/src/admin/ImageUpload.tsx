import React, { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { uploadImages } from './uploadImages';

export interface ImageAsset {
  id: number;
  publicUrl: string;
  originalFilename: string;
  mimeType: string;
}

export function ImageUpload({portrait, label, onSelect}: {
  portrait?: boolean; label: string; onSelect: (asset: ImageAsset) => void;
}) {
  const client = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const latest = useRef(onSelect);
  latest.current = onSelect;

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    const file = field.files?.[0];
    field.value = '';
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type) || file.size > 5*1024*1024) {
      setMessage('Choose a JPG, PNG, WebP or GIF up to 5 MB.');
      return;
    }
    setBusy(true);
    setMessage('');
    const form = field.form;
    const preventSave = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    form?.addEventListener('submit', preventSave, true);
    try {
      const body = await uploadImages(file);
      if (portrait) body.append('portrait', 'true');
      const asset = await apiFetch<ImageAsset>('/api/admin/media/upload', {method:'POST', body});
      client.setQueryData(['selected-media',asset.id], asset);
      if (!portrait) {
        for (const key of ['admin-media','admin-media-picker','brand-images'])
          void client.invalidateQueries({queryKey:[key]});
      }
      if (input.current) {
        latest.current(asset);
        setMessage(portrait ? 'Photo stored outside the gallery. Save to apply.' : 'Added to Media. Save to apply.');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed. Please try again.');
    } finally {
      form?.removeEventListener('submit', preventSave, true);
      setBusy(false);
    }
  }
  return <div className="inline-upload">
    <input hidden type="file" ref={input} accept="image/png,image/jpeg,image/webp,image/gif" onChange={upload} />
    <button className="btn btn-sm btn-outline-primary" type="button" disabled={busy}
      aria-label={'Upload ' + label + ' from device'} onClick={() => input.current?.click()}>
      <i className="bi bi-upload me-2" />{busy ? 'Uploading…' : 'Upload from device'}
    </button>
    <small role="status">{busy ? 'Wait for the upload before saving.' : message}</small>
  </div>;
}
