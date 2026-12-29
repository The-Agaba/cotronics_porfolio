import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

const PLATFORM_OPTIONS = [
  { value: 'facebook', label: 'Facebook', iconClass: 'fab fa-facebook-f' },
  { value: 'instagram', label: 'Instagram', iconClass: 'fab fa-instagram' },
  { value: 'linkedin', label: 'LinkedIn', iconClass: 'fab fa-linkedin-in' },
  { value: 'whatsapp', label: 'WhatsApp', iconClass: 'fab fa-whatsapp' },
  { value: 'youtube', label: 'YouTube', iconClass: 'fab fa-youtube' },
  { value: 'tiktok', label: 'TikTok', iconClass: 'fab fa-tiktok' },
  { value: 'x', label: 'X', iconClass: 'fab fa-x-twitter' },
  { value: 'github', label: 'GitHub', iconClass: 'fab fa-github' },
  { value: 'telegram', label: 'Telegram', iconClass: 'fab fa-telegram-plane' },
  { value: 'website', label: 'Website', iconClass: 'fas fa-globe' },
];

type SocialForm = { id?: number; platform: string; url: string; iconClass: string; sortOrder: number; visible: boolean };

export const AdminContactSocialPage: React.FC = () => {
  const qc = useQueryClient();
  const { data: contact } = useQuery({ queryKey: ['admin-contact'], queryFn: () => apiFetch<any>('/api/admin/settings/contact') });
  const { data: socials = [] } = useQuery({ queryKey: ['admin-social'], queryFn: () => apiFetch<any[]>('/api/admin/settings/social') });

  const [form, setForm] = useState<any>({});
  const [socialForm, setSocialForm] = useState<SocialForm>({ platform: 'instagram', url: '', iconClass: 'fab fa-instagram', sortOrder: 1, visible: true });
  const [editingSocialId, setEditingSocialId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; tone: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => { if (contact) setForm(contact); }, [contact]);

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings/contact', { method: 'PUT', body: JSON.stringify(form) });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      setFeedback({ message: 'Contact information updated.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not update contact information.', tone: 'error' });
    }
  };

  const addSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings/social', { method: 'POST', body: JSON.stringify(socialForm) });
      qc.invalidateQueries({ queryKey: ['admin-social'] });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      setEditingSocialId(null);
      setSocialForm({ platform: 'instagram', url: '', iconClass: 'fab fa-instagram', sortOrder: 1, visible: true });
      setFeedback({ message: editingSocialId ? 'Social link updated.' : 'Social link added.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not save this social link.', tone: 'error' });
    }
  };

  const deleteSocial = async () => {
    if (pendingDelete == null) return;
    try {
      await apiFetch(`/api/admin/settings/social/${pendingDelete}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-social'] });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      setFeedback({ message: 'Social link deleted.', tone: 'success' });
    } catch (error: any) {
      setFeedback({ message: error.message || 'Could not delete this social link.', tone: 'error' });
    } finally {
      setPendingDelete(null);
    }
  };

  const startEdit = (social: SocialForm) => {
    setEditingSocialId(social.id || null);
    setSocialForm({ ...social, platform: social.platform.toLowerCase() });
  };

  return (
    <div className="d-flex flex-column gap-4">
      <h2>Contact &amp; Social Links</h2>
      <form onSubmit={saveContact} className="card border-0 shadow-sm p-4">
        <div className="row g-3">
          <div className="col-md-4"><label className="form-label" htmlFor="contact-input-0">Phone</label><input id="contact-input-0" type="tel" className="form-control" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="contact-input-1">Email</label><input id="contact-input-1" type="email" className="form-control" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="contact-input-2">WhatsApp</label><input id="contact-input-2" type="tel" className="form-control" value={form.whatsappNumber || ''} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} /></div>
          <div className="col-md-6"><label className="form-label" htmlFor="contact-input-3">Address</label><input id="contact-input-3" className="form-control" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label" htmlFor="contact-input-4">City</label><input id="contact-input-4" className="form-control" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label" htmlFor="contact-input-5">Opening Hours</label><input id="contact-input-5" className="form-control" value={form.openingHours || ''} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} /></div>
          <div className="col-12"><label className="form-label" htmlFor="contact-input-6">Map Embed URL</label><input id="contact-input-6" className="form-control" value={form.mapEmbedUrl || ''} onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })} /></div>
          <div className="col-12"><button type="submit" className="btn text-white" style={{ background: '#AB1F23' }}>Save Contact Info</button></div>
        </div>
      </form>

      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Social Links</h3>
        <form onSubmit={addSocial} className="row g-2 mb-3">
          <div className="col-md-3"><select aria-label="Platform" required className="form-select" value={socialForm.platform} onChange={(e) => { const option = PLATFORM_OPTIONS.find((item) => item.value === e.target.value) || PLATFORM_OPTIONS[0]; setSocialForm({ ...socialForm, platform: option.value, iconClass: option.iconClass }); }}>{PLATFORM_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
          <div className="col-md-5"><input aria-label="Profile link" required type="url" placeholder="https://..." className="form-control" value={socialForm.url} onChange={(e) => setSocialForm({ ...socialForm, url: e.target.value })} /></div>
          <div className="col-md-2"><button type="submit" className="btn btn-dark w-100">{editingSocialId ? 'Update' : 'Add'}</button></div>
          <div className="col-md-2">{editingSocialId && <button type="button" className="btn btn-light w-100" onClick={() => { setEditingSocialId(null); setSocialForm({ platform: 'instagram', url: '', iconClass: 'fab fa-instagram', sortOrder: 1, visible: true }); }}>Cancel</button>}</div>
        </form>
        <table className="table table-sm mb-0">
          <thead><tr><th>Platform</th><th>URL</th><th>Preview</th><th></th></tr></thead>
          <tbody>
            {socials.map((s) => (
              <tr key={s.id}>
                <td data-label="Platform">{s.platform}</td>
                <td data-label="URL" className="small">{s.url}</td>
                <td data-label="Icon"><i className={s.iconClass} aria-label={`${s.platform} icon`} /></td>
                <td data-actions="" className="text-end"><button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => startEdit(s)}>Edit</button><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setPendingDelete(s.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <AdminToast message={feedback?.message || null} tone={feedback?.tone} onClose={() => setFeedback(null)} />
      <AdminConfirmDialog open={pendingDelete != null} title="Delete this social link?" message="The link will disappear from the public header and footer. Confirm only if it is no longer needed." confirmLabel="Delete link" destructive onCancel={() => setPendingDelete(null)} onConfirm={deleteSocial} />
    </div>
  );
};
