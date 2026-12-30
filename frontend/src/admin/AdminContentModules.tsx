import { MediaImage } from '../components/MediaImage';
import { Portrait } from '../components/Portrait';
import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { PortfolioFields } from './PortfolioFields';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'url' | 'textarea' | 'number' | 'select' | 'media' | 'social';
  options?: string[];
  required?: boolean;
}

interface CrudProps {
  children?: React.ReactNode;
  title: string;
  endpoint: string;
  fields: FieldDef[];
  paginated?: boolean;
  defaultItem?: Record<string, any>;
}

export const AdminGenericCrudPage: React.FC<CrudProps> = ({ title, endpoint, fields, paginated = true, defaultItem = {}, children }) => {
  const qc = useQueryClient();
  const portfolio = endpoint.endsWith('/portfolio');
  const [saving, setSaving] = useState(false);
  const [publish, setPublish] = useState(false);
  const openEditor = (item: Record<string, any>) => {
    setEditing({ ...item });
    requestAnimationFrame(() => document.getElementById('content-editor')?.scrollIntoView({ block: 'start' }));
  };
  const [editing, setEditing] = useState<Record<string, any> | null>(null);
  const [search, setSearch] = useState('');
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-crud', endpoint, search],
    queryFn: () => apiFetch<any>(`${endpoint}${search ? `?q=${encodeURIComponent(search)}` : ''}`),
  });
  const { data: mediaData } = useQuery({
    queryKey: ['admin-media-picker'],
    queryFn: () => apiFetch<any>('/api/admin/media?page=0&size=100'),
  });

  const items: any[] = paginated ? data?.items || [] : data || [];
  const mediaItems: any[] = mediaData?.items || [];

  const parseSocialLinks = (value: string) => {
    try {
      return JSON.parse(value || '{}') as Record<string, string>;
    } catch {
      return {};
    }
  };

  const save = async () => {
    setPublish(false);
    if (!editing || saving) return;
    if (endpoint.endsWith('/team')) {
      const links = parseSocialLinks(editing.socialJson ?? '{}');
      if (!links.whatsapp?.trim()) {
        setFeedback({ message: 'A WhatsApp number or link is required for every team member.', tone: 'error' });
        return;
      }
    }
    if (endpoint.endsWith('/testimonials') && !editing.photoId) {
      setFeedback({ message: 'A client photo is required for every testimonial.', tone: 'error' });
      return;
    }
    try {
      setSaving(true);
      const payload = portfolio && editing.projectType === 'PRODUCT' ? { ...editing, liveUrl: null } : editing;
      const saved = await apiFetch<any>(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      if (portfolio) qc.invalidateQueries({ queryKey: ['portfolio'] });
      qc.invalidateQueries({ queryKey: ['admin-crud', endpoint] });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      setEditing(null);
      const noPreview = portfolio && saved?.projectType === 'WEBSITE' && !saved.previewImageUrl;
      const message = noPreview
        ? `Website saved. No sharing image found. Using ${saved.mediaId ? 'your cover' : 'the placeholder'}.`
        : `${title} saved successfully.`;
      setFeedback({ message, tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || `Could not save ${title.toLowerCase()}.`, tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (pendingDelete == null) return;
    try {
      await apiFetch(`${endpoint}/${pendingDelete}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-crud', endpoint] });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      setFeedback({ message: `${title} item deleted.`, tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || `Could not delete this ${title.toLowerCase()} item.`, tone: 'error' });
    } finally {
      setPendingDelete(null);
    }
  };

  const tableFields = portfolio
    ? [{ key: 'title', label: 'Project' }, { key: 'projectType', label: 'Type' }, { key: 'status', label: 'Status' }]
    : fields.filter((field) => !['slug', 'iconClass', 'photoId'].includes(field.key)).slice(0, 3);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">{title}</h2>
        <button type="button" className="btn text-white" style={{ background: '#AB1F23' }} onClick={() => openEditor(defaultItem)}>
          + Add New
        </button>
      </div>

      {children}
      <div className="mb-3" style={{ maxWidth: 320 }}>
        <input className="form-control" type="search" aria-label={`Search ${title}`} placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {editing && (
        <form id="content-editor" onSubmit={e=>{
          e.preventDefault();
          if(endpoint.endsWith('/blog') && editing.status==='PUBLISHED' && !editing.publishedAt) setPublish(true);
          else void save();
        }} className="card border-0 shadow-sm p-4 mb-4">
          <h3 className="h5 mb-3">{editing.id ? 'Edit Item' : 'Create Item'}</h3>
          <fieldset disabled={saving}>
            {portfolio && <PortfolioFields value={editing} onChange={setEditing} media={mediaItems} />}
            <div className="row g-3">
              {fields.map((f) => (
                <div key={f.key} className={f.type === 'textarea' ? 'col-12' : 'col-md-6'}>
                  <label htmlFor={f.key} className="form-label small fw-bold">{f.label}{f.required && " *"}</label>
                  {f.type === 'textarea' ? (
                    <textarea id={f.key} required={f.required} rows={3} className="form-control" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })} />
                  ) : f.type === 'media' ? (
                    <>
                      <select id={f.key} required={f.required} className="form-select" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value ? Number(e.target.value) : null })}>
                        <option value="">Choose an image</option>
                        {mediaItems.map((media) => <option key={media.id} value={media.id}>{media.originalFilename}</option>)}
                      </select>
                      {editing[f.key] && mediaItems.find((media) => media.id === editing[f.key])?.publicUrl && (
                        f.key === 'photoId' ? <div style={{ width: 80 }}><Portrait src={mediaItems.find(m => m.id === editing[f.key])?.publicUrl} alt="Selected portrait" /></div> : <MediaImage sizes="96px" src={mediaItems.find((media) => media.id === editing[f.key]).publicUrl} alt="Selected preview" className="mt-2 rounded" style={{ width: 96, height: 64, objectFit: 'cover' }} />
                      )}
                    </>
                  ) : f.type === 'social' ? (
                    <div className="row g-2">
                      {(['whatsapp', 'linkedin', 'instagram'] as const).map((platform) => {
                        const links = parseSocialLinks(editing[f.key] ?? '{}');
                        const isWhatsapp = platform === 'whatsapp';
                        return <div className="col-md-4" key={platform}><label className="form-label small text-muted text-capitalize">{isWhatsapp ? 'WhatsApp number or link (required)' : `${platform} (optional)`}</label><input type={isWhatsapp ? 'text' : 'url'} inputMode={isWhatsapp ? 'tel' : undefined} required={isWhatsapp} className="form-control" placeholder={isWhatsapp ? '255700000000 or https://wa.me/...' : 'https://...'} value={links[platform] || ''} onChange={(e) => setEditing({ ...editing, [f.key]: JSON.stringify({ ...links, [platform]: e.target.value }) })} /></div>;
                      })}
                    </div>
                  ) : f.type === 'select' ? (
                    <select id={f.key} className="form-select" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}>
                      {(f.options || []).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  ) : (
                    <input id={f.key} required={f.required} type={f.type || 'text'} className="form-control" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 d-flex gap-2">
              <button type="submit" className="btn btn-primary">{saving ? 'Saving…' : 'Save'}</button>
              <button type="button" className="btn btn-light" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </fieldset>
        </form>
      )}

      <div className="card records-panel border-0 shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                {tableFields.map((f) => <th key={f.key}>{f.label}</th>)}
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={tableFields.length + 1} className="text-center py-4">Loading...</td></tr>}
              {!isLoading && items.map((item) => (
                <tr key={item.id}>
                  {tableFields.map((f) => (
                    <td data-label={f.label} key={f.key} className="small">{String(item[f.key] ?? '')}</td>
                  ))}
                  <td className="table-actions text-end">
                    <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => openEditor(item)}>Edit</button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setPendingDelete(item.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <AdminToast message={feedback?.message || null} tone={feedback?.tone} onClose={() => setFeedback(null)} />
      <AdminConfirmDialog open={publish} title="Publish and notify subscribers?"
        message="This article will appear on the public website. Its title, summary and link will be queued for active newsletter subscribers."
        confirmLabel="Publish" onCancel={()=>setPublish(false)} onConfirm={save}/>
      <AdminConfirmDialog
        open={pendingDelete != null}
        title="Delete this content?"
        message={`This will remove the selected ${title.toLowerCase()} item from the public site. Confirm only if you no longer need it.`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={remove}
      />
    </div>
  );
};
