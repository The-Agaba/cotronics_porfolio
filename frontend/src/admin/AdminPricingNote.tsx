import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import type { PricingNote } from '../types/site';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

const endpoint = '/api/admin/settings/pricing-note';
const key = ['admin-pricing-note'];

export function AdminPricingNote() {
  const client = useQueryClient();
  const { data, isError, refetch } = useQuery({ queryKey: key, queryFn: () => apiFetch<PricingNote>(endpoint) });
  const [draft, setDraft] = useState<PricingNote | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{message: string; tone: 'success' | 'error'}>();

  async function save() {
    if (!draft || saving) return;
    setConfirm(false);
    setSaving(true);
    try {
      const saved = await apiFetch<PricingNote>(endpoint, {method:'PUT', body:JSON.stringify(draft)});
      client.setQueryData(key, saved);
      client.invalidateQueries({queryKey:['site-bundle']});
      setDraft(null);
      setFeedback({message: saved.visible ? 'Pricing note updated.' : 'Pricing note hidden.', tone:'success'});
    } catch (error) {
      setFeedback({message:(error as Error).message, tone:'error'});
    } finally { setSaving(false); }
  }

  if (!data) return isError
    ? <button className="btn btn-light mb-3" onClick={()=>refetch()}>Retry loading pricing note</button>
    : <p>Loading pricing note…</p>;

  const note = draft || data;
  return <section className="card border-0 shadow-sm p-3 p-md-4 mb-4" aria-label="Pricing note">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <h3 className="h5 m-0">Pricing note</h3>
      {!draft && <button className="btn btn-sm btn-outline-dark" onClick={()=>setDraft(data)}>
        <i className="bi bi-pencil me-2" aria-hidden="true"/>Edit note
      </button>}
    </div>
    {draft && <form id="pricing-note-form" onSubmit={event=>{event.preventDefault(); setConfirm(true);}}>
      <fieldset className="d-grid gap-3 mb-3" disabled={saving}>
        <label className="fw-semibold">Heading
          <input required maxLength={80} className="form-control mt-1" value={draft.heading}
            onChange={e=>setDraft({...draft, heading:e.target.value})}/>
        </label>
        <label className="fw-semibold">Message
          <textarea required rows={3} maxLength={400} className="form-control mt-1" value={draft.message}
            onChange={e=>setDraft({...draft, message:e.target.value})}/>
        </label>
        <label className="form-check form-switch">
          <input type="checkbox" className="form-check-input" checked={draft.visible}
            onChange={e=>setDraft({...draft, visible:e.target.checked})}/>
          Show this note above the packages
        </label>
      </fieldset>
    </form>}
    {!note.visible && <small className="text-muted mb-2">
      {draft ? 'Saving will hide this note from visitors and keep your wording.' : 'Hidden from visitors.'}
    </small>}
    <div className="pricing-note bg-light mb-0">
      <p><strong>{note.heading}</strong><br />{note.message}</p>
      <a className="default-btn" href="/contact" target="_blank" rel="noreferrer">Contact Us</a>
    </div>
    {draft && <div className="d-flex gap-2 mt-3">
      <button type="submit" form="pricing-note-form" className="btn btn-primary"
        disabled={saving || !draft.heading.trim() || !draft.message.trim()}>{saving?'Saving…':'Save note'}</button>
      <button className="btn btn-light" disabled={saving} onClick={()=>setDraft(null)}>Cancel</button>
    </div>}
    <AdminConfirmDialog open={confirm} title={note.visible?'Update the pricing note?':'Hide the pricing note?'}
      message={note.visible?'Visitors will see this message and the Contact Us button above the packages. Package prices will stay the same.':
        'This saves your text and hides the entire notice, including the Contact Us button. You can show it again anytime.'}
      confirmLabel="Save changes" onConfirm={save} onCancel={()=>setConfirm(false)}/>
    <AdminToast message={feedback?.message || null} tone={feedback?.tone} onClose={()=>setFeedback(undefined)}/>
  </section>;
}
