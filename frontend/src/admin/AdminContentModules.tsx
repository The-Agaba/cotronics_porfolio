import { ImageUpload } from './ImageUpload';
import { numberForEdit } from './WhatsAppNumber';
import { TeamProfileFields } from './TeamProfileFields';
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
  type?: 'icon' | 'datetime-local' | 'date' | 'text' | 'url' | 'textarea' | 'number' | 'select' | 'media' | 'social';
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
  const {data: categories=[]} = useQuery({
    queryKey:['blog-categories'],enabled:endpoint.endsWith('/blog'),
    queryFn:()=>apiFetch<{id:number;name:string}[]>('/api/admin/content/blog-categories'),
  });
  const [saving, setSaving] = useState(false);
  const [publish, setPublish] = useState(false);
  const openEditor = (item: Record<string, any>) => {
    const draft = {...item};
    if (endpoint.endsWith('/team')) {
      const links = parseSocialLinks(item.socialJson);
      draft.socialJson = JSON.stringify({ ...links, whatsapp: numberForEdit(links.whatsapp) });
    }
    if (portfolio && item.completedDate && !/^\d{4}-\d{2}-\d{2}$/.test(item.completedDate)) {
      draft.progress = item.completedDate;
      draft.completedDate = '';
    }
    if (item.publishedAt) {
      const d = new Date(item.publishedAt);
      draft.publishedAt = new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
      draft.originalDate = item.publishedAt;
    }
    setEditing(draft);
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
  const library: any[] = mediaData?.items || [];
  const selectedId = editing?.photoId || editing?.coverMediaId || editing?.mediaId || editing?.logoId;
  const {data: selected} = useQuery({
    queryKey: ['selected-media',selectedId],
    enabled: !!selectedId && !library.some(m => m.id === selectedId),
    queryFn: () => apiFetch<any>('/api/admin/media/' + selectedId),
    retry: false,
  });
  const mediaItems = selected && !library.some(m => m.id === selected.id) ? [selected, ...library] : library;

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
        setFeedback({ message: 'A WhatsApp number is required for every team member.', tone: 'error' });
        return;
      }
    }
    if (endpoint.endsWith('/testimonials') && !editing.photoId) {
      setFeedback({ message: 'A client photo is required for every testimonial.', tone: 'error' });
      return;
    }
    try {
      setSaving(true);
      const {originalDate, progress, ...payload} = editing;
      if (endpoint.endsWith('/partners')) payload.visible = String(payload.visible) === 'true';
      if (portfolio && !payload.completedDate) payload.completedDate = progress || 'Ongoing';
      if (portfolio && editing.projectType === 'PRODUCT') payload.liveUrl = null;
      if (endpoint.endsWith('/blog')) {
        const date = editing.publishedAt && new Date(editing.publishedAt);
        payload.publishedAt = date ? (originalDate && Math.abs(Date.parse(originalDate)-date.getTime())<60000 ? originalDate : date.toISOString()) : null;
      }
      const saved = await apiFetch<any>(endpoint, { method: 'POST', body: JSON.stringify(payload) });
      if (portfolio) qc.invalidateQueries({ queryKey: ['portfolio'] });
      qc.invalidateQueries({ queryKey: ['admin-crud', endpoint] });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      setEditing(null);
      const noPreview = portfolio && saved?.projectType === 'WEBSITE' && !saved.useScreenshot && !saved.previewImageUrl;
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
    ? [{ key: 'title', label: 'Project' }, { key:'sortOrder', label:'Order' }, { key: 'projectType', label: 'Type' }, { key: 'status', label: 'Status' }]
    : fields.filter((field) => !['slug', 'iconClass', 'photoId', 'logoId'].includes(field.key)).slice(0, 3);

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
        <form key={editing.id ?? 'new'} id="content-editor" onSubmit={e=>{
          e.preventDefault();
          if(endpoint.endsWith('/blog') && editing.status==='PUBLISHED' && !editing.originalDate) setPublish(true);
          else void save();
        }} className="card border-0 shadow-sm p-4 mb-4">
          <h3 className="h5 mb-3">{editing.id ? 'Edit Item' : 'Create Item'}</h3>
          <fieldset disabled={saving}>
            {endpoint.endsWith('/testimonials') && !editing.approved &&
              <p className="alert alert-light border">Unpublished draft. Confirm the wording, photo and rating with the customer before making this visible.</p>}
            {endpoint.endsWith('/blog') && <label className="w-100 mb-3">Category
              <select className="form-select" value={editing.categoryId||''} onChange={e=>setEditing({...editing,categoryId:Number(e.target.value)||null})}>
                <option value="">General</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>}
            {portfolio && <PortfolioFields value={editing} onChange={setEditing} media={mediaItems} />}
            <div className="row g-3">
              {fields.filter(f => !endpoint.endsWith('/team') || !['photoId', 'socialJson'].includes(f.key)).map((f) => (
                <div key={f.key} className={f.type === 'textarea' ? 'col-12' : 'col-md-6'}>
                  <label htmlFor={f.key} className="form-label small fw-bold">{f.label}{f.required && " *"}</label>
                  {f.key === 'completedDate' && !editing.completedDate && <select className="form-select mb-2" aria-label="Project progress" value={editing.progress||'Ongoing'} onChange={e=>setEditing({...editing,progress:e.target.value})}>
                    {Array.from(new Set(['Ongoing','In Development','Prototype','Completed',editing.progress])).filter(Boolean).map(p=><option key={p}>{p}</option>)}
                  </select>}
                  {f.key === 'websiteUrl' && endpoint.endsWith('/partners') ? (
                    <>
                      <input id={f.key} className="form-control" type="url" inputMode="url" required maxLength={300}
                        pattern="https?://.+" placeholder="https://example.com" aria-describedby="partner-link-help"
                        value={editing.websiteUrl || ''} onChange={e => setEditing({...editing, websiteUrl:e.target.value})} />
                      <small id="partner-link-help">Clicking the logo opens this page in a new tab.</small>
                    </>
                  ) : f.type === 'icon' ? (
                    <div className="input-group">
                      <span className="input-group-text"><i className={'bi '+editing.iconClass} /></span>
                      <select id={f.key} className="form-select" value={editing.iconClass} onChange={e=>setEditing({...editing,iconClass:e.target.value})}>
                        {Object.entries({'bi-cpu':'Processor','bi-box-seam':'3D design','bi-code-slash':'Software','bi-motherboard':'Electronics','bi-shield-check':'Security','bi-mortarboard':'Education','bi-router':'Networking','bi-gear':'Engineering'}).map(([value,label])=><option value={value} key={value}>{label}</option>)}
                      </select>
                    </div>
                  ) : f.type === 'textarea' ? (
                    <textarea id={f.key} required={f.required} rows={3} className="form-control" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })} />
                  ) : f.type === 'media' ? (
                    <>
                      <select id={f.key} required={f.required} className="form-select" value={editing[f.key] ?? ''} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value ? Number(e.target.value) : null })}>
                        <option value="">Choose an image</option>
                        {mediaItems.filter(media => f.key !== 'logoId' || (!media.placeholder && media.mimeType?.startsWith('image/'))).map((media: any) => <option key={media.id} value={media.id}>{media.originalFilename}</option>)}
                      </select>
                      <ImageUpload label={f.label} portrait={f.key === 'photoId'}
                        onSelect={asset => setEditing({ ...editing, [f.key]: asset.id })} />
                      {editing[f.key] && mediaItems.find((media: any) => media.id === editing[f.key])?.publicUrl && (
                        f.key === 'photoId' ? <div style={{ width: 80 }}><Portrait src={mediaItems.find((m: any) => m.id === editing[f.key])?.publicUrl} alt="Selected portrait" /></div> : <MediaImage sizes="96px" src={mediaItems.find((media: any) => media.id === editing[f.key]).publicUrl} alt="Selected preview" className="mt-2 rounded" style={{ width: 96, height: 64, objectFit: f.key === 'logoId' ? 'contain' : 'cover' }} />
                      )}
                    </>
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
            {endpoint.endsWith('/team') && <TeamProfileFields media={mediaItems} photoId={editing.photoId}
              links={parseSocialLinks(editing.socialJson)}
              onPhoto={photoId => setEditing({ ...editing, photoId })}
              onLinks={links => setEditing({ ...editing, socialJson: JSON.stringify(links) })} />}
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
                  <td className="table-actions text-end"><div className="row-tools">
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => openEditor(item)}>Edit</button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setPendingDelete(item.id)}>Delete</button></div>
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
