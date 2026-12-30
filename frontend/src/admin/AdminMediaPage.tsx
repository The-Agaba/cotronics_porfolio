import { MediaImage } from '../components/MediaImage';
import { uploadImages } from './uploadImages';
import { portraitUrl } from '../components/Portrait';
import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

export const AdminMediaPage: React.FC = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<any | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; tone: 'success' | 'error' | 'info' } | null>(null);
  const { data } = useQuery({
    queryKey: ['admin-media', search],
    queryFn: () => apiFetch<any>(`/api/admin/media${search ? `?q=${encodeURIComponent(search)}` : ''}`),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const acceptedTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
    if (!acceptedTypes.has(file.type)) {
      setFeedback({ message: 'Use a PNG, JPEG, WebP, or GIF image.', tone: 'error' });
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ message: 'Images must be 5 MB or smaller.', tone: 'error' });
      e.target.value = '';
      return;
    }
    try {
      const fd = await uploadImages(file);
      await apiFetch('/api/admin/media/upload', { method: 'POST', body: fd });
      qc.invalidateQueries({ queryKey: ['admin-media'] });
      qc.invalidateQueries({ queryKey: ['admin-media-picker'] });
      setFeedback({ message: 'Image uploaded successfully.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not upload this image.', tone: 'error' });
    } finally {
      e.target.value = '';
    }
  };

  const remove = async () => {
    if (!pendingDelete) return;
    try {
      await apiFetch(`/api/admin/media/${pendingDelete.id}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-media'] });
      qc.invalidateQueries({ queryKey: ['admin-media-picker'] });
      setFeedback({ message: 'Media deleted successfully.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not delete this media.', tone: 'error' });
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Media Library</h2>
      <div className="card border-0 shadow-sm p-3 mb-4 d-flex flex-md-row gap-3 align-items-center">
        <input className="form-control" type="search" aria-label="Search media" placeholder="Search filename..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ maxWidth: 260 }} />
        <label className="btn text-white mb-0 flex-shrink-0" style={{ background: '#AB1F23' }}>
          Upload Image <input type="file" hidden accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleUpload} />
        </label>
        <span className="small text-muted">PNG, JPEG, WebP, or GIF up to 5 MB</span>
      </div>

      <div className="row g-3">
        {(data?.items || []).map((m: any) => (
          <div key={m.id} className="col-lg-3 col-md-4 col-sm-6">
            <div className="card border-0 shadow-sm h-100">
              <MediaImage sizes="(max-width: 600px) 45vw, 240px" src={/placeholder-(team|testimonial)/i.test(m.publicUrl) ? portraitUrl(m.publicUrl) : m.publicUrl} alt={m.altText} className="card-img-top" style={{ height: 150, objectFit: 'cover' }} />
              <div className="card-body p-2">
                <div className="small fw-bold text-truncate">{m.originalFilename}</div>
                {m.placeholder && <span className="badge bg-warning text-dark mt-1">Placeholder</span>}
                {m.originalFilename?.toLowerCase().includes('logo') && <span className="badge bg-info text-dark mt-1">Protected logo</span>}
              </div>
              <div className="card-footer bg-white border-0 d-flex justify-content-between pt-0">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={async () => { await navigator.clipboard.writeText(m.publicUrl); setFeedback({ message: 'Media URL copied.', tone: 'info' }); }}>Copy URL</button>
                {m.originalFilename?.toLowerCase().includes('logo') ? (
                  <button type="button" className="btn btn-sm btn-outline-secondary" disabled>Protected</button>
                ) : (
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setPendingDelete(m)}>Delete</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <AdminToast message={feedback?.message || null} tone={feedback?.tone} onClose={() => setFeedback(null)} />
      <AdminConfirmDialog
        open={pendingDelete != null}
        title="Delete this image?"
        message={`This will remove ${pendingDelete?.originalFilename || 'the selected image'} from the media library. Any page still using it may fall back to a placeholder.`}
        confirmLabel="Delete image"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={remove}
      />
    </div>
  );
};
