import { numberForEdit, WhatsAppNumber } from './WhatsAppNumber';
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

  useEffect(() => { if (contact) setForm({ ...contact, whatsappNumber: numberForEdit(contact.whatsappNumber) }); }, [contact]);

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings/contact', { method: 'PUT', body: JSON.stringify(form) });
      qc.invalidateQueries({ queryKey: ['site-bundle'] });
      qc.invalidateQueries({ queryKey: ['admin-contact'] });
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
    const platform = social.platform.toLowerCase();
    setSocialForm({ ...social, platform, url: platform === 'whatsapp' ? numberForEdit(social.url) : social.url });
  };

  return (
    <div className="d-flex flex-column gap-4">
      <h2>Contact &amp; Social Links</h2>
      <form onSubmit={saveContact} className="card border-0 shadow-sm p-4">
        <div className="row g-3">
          <div className="col-md-4"><label className="form-label" htmlFor="contact-input-0">Phone</label><input id="contact-input-0" type="tel" className="form-control" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="contact-input-1">Email</label><input id="contact-input-1" type="email" className="form-control" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="contact-input-2">WhatsApp number *</label><WhatsAppNumber id="contact-input-2" value={form.whatsappNumber} onChange={whatsappNumber => setForm({ ...form, whatsappNumber })} /></div>
          <div className="col-md-6"><label className="form-label" htmlFor="contact-input-3">Address</label><input id="contact-input-3" className="form-control" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label" htmlFor="contact-input-4">City</label><input id="contact-input-4" className="form-control" value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <Hours value={form.openingHours || ''} change={openingHours=>setForm({...form,openingHours})} />
          <div className="col-12"><label className="form-label" htmlFor="contact-input-6">Location URL</label><input id="contact-input-6" type="url" aria-describedby="map-help" className="form-control" value={form.mapEmbedUrl || ''} onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })} /><small id="map-help" className="text-muted">Copy the location link from Google Maps and paste it here.</small></div>
          <div className="col-12"><button type="submit" className="btn text-white" style={{ background: '#AB1F23' }}>Save Contact Info</button></div>
        </div>
      </form>

      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Social Links</h3>
        <form onSubmit={addSocial} className="row g-2 mb-3">
          <div className="col-md-3"><select aria-label="Platform" required className="form-select" value={socialForm.platform} onChange={(e) => { const option = PLATFORM_OPTIONS.find((item) => item.value === e.target.value) || PLATFORM_OPTIONS[0]; setSocialForm({ ...socialForm, platform: option.value, iconClass: option.iconClass, url: option.value === "whatsapp" || socialForm.platform === "whatsapp" ? "" : socialForm.url }); }}>{PLATFORM_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
          <div className="col-md-5">{socialForm.platform === 'whatsapp'
            ? <WhatsAppNumber id="social-phone" value={socialForm.url} onChange={url => setSocialForm({ ...socialForm, url })} />
            : <input aria-label="Profile link" required type="url" placeholder="https://..." className="form-control" value={socialForm.url} onChange={(e) => setSocialForm({ ...socialForm, url: e.target.value })} />}</div>
          <div className="col-md-2"><button type="submit" className="btn btn-dark w-100">{editingSocialId ? 'Update' : 'Add'}</button></div>
          <div className="col-md-2">{editingSocialId && <button type="button" className="btn btn-light w-100" onClick={() => { setEditingSocialId(null); setSocialForm({ platform: 'instagram', url: '', iconClass: 'fab fa-instagram', sortOrder: 1, visible: true }); }}>Cancel</button>}</div>
        </form>
        <table className="table table-sm mb-0">
          <thead><tr><th>Platform</th><th>Link or number</th><th>Preview</th><th></th></tr></thead>
          <tbody>
            {socials.map((s) => (
              <tr key={s.id}>
                <td data-label="Platform">{s.platform}</td>
                <td data-label="Link or number" className="small">{s.platform.toLowerCase() === 'whatsapp' ? numberForEdit(s.url) : s.url}</td>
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

function Hours({value,change}:{value:string;change:(s:string)=>void}) {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const parts = value.match(/^(\w+) - (\w+): (\d\d:\d\d) - (\d\d:\d\d)/)?.slice(1) || ['Mon','Fri','08:00','17:00'];
  function set(i:number,s:string) {
    parts[i]=s;
    change(parts[0]+' - '+parts[1]+': '+parts[2]+' - '+parts[3]+' EAT');
  }
  return <fieldset className="col-12"><legend className="fs-6">Business hours · East Africa time</legend>
    {value && <small>Saved or selected hours · {value}</small>}
    <div className="row g-2">{['First day','Last day','Opens','Closes'].map((label,i)=>
      <label key={label} className="col-6 col-md-3">{label}
        {i<2 ? <select className="form-select" value={parts[i]} onChange={e=>set(i,e.target.value)}>{days.map(day=><option key={day}>{day}</option>)}</select>
          : <input className="form-control" type="time" required value={parts[i]} onChange={e=>{if(e.target.value)set(i,e.target.value);}}/>}
      </label>)}</div>
  </fieldset>;
}
