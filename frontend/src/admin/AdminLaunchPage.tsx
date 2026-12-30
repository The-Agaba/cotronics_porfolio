import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { Launch, useLaunch, launchLifetime } from '../components/Launch';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

function localDate(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

export function AdminLaunchPage() {
  const client = useQueryClient();
  const { data, isError, refetch } = useLaunch();
  const [draft, setDraft] = useState<Launch | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const item = draft || data;
  if (!item) return isError ? <button className="btn btn-light" onClick={()=>refetch()}>Retry loading launch</button> : <p>Loading launch…</p>;
  const arrived = Date.parse(item.arrivesAt) <= Date.now();
  const expired = Date.parse(item.arrivesAt) <= Date.now() - launchLifetime*1000;

  const save = async () => {
    setConfirm(false);
    setBusy(true);
    try {
      const {heading, description, revision, arrivesAt} = item;
      const saved = await apiFetch<Launch>('/api/admin/launch', {method:'PUT', body:JSON.stringify({heading,description,revision,arrivesAt})});
      client.setQueryData(['launch'], saved);
      setDraft(null);
      setFeedback('Launch updated.');
    } catch (error) { setFeedback((error as Error).message); } finally { setBusy(false); }
  };

  return <section style={{maxWidth:720}}>
    <div className="d-flex align-items-center justify-content-between mb-3">
      <h2>Coming soon</h2><a href="/coming-soon" target="_blank" rel="noreferrer">View page <i className="bi bi-box-arrow-up-right"/></a>
    </div>
    <form className="card p-4 shadow-sm border-0 d-grid gap-3" onSubmit={e=>{e.preventDefault();setConfirm(true);}}>
      <p className="mb-0">One countdown appears at a time. The announcement stays up for 30 days or until you schedule the next launch.</p>
      <label className="fw-bold">Launch title<input className="form-control mt-1" required maxLength={120} value={item.heading} onChange={e=>setDraft({...item,heading:e.target.value})}/></label>
      <label className="fw-bold">Short description<textarea className="form-control mt-1" rows={3} maxLength={400} value={item.description} placeholder="Leave blank to use the company tagline" onChange={e=>setDraft({...item,description:e.target.value})}/></label>
      <label className="fw-bold">Launch time ({Intl.DateTimeFormat().resolvedOptions().timeZone})
        <input type="datetime-local" required className="form-control mt-1"
          value={item.arrivesAt ? localDate(item.arrivesAt) : ''}
          onChange={e=>{const date=new Date(e.target.value);setDraft({...item, arrivesAt:Number.isFinite(date.getTime())?date.toISOString():''});}}/>
      </label>
      <div className="d-flex flex-wrap gap-2">
        {[1,7,30].map(days=><button key={days} type="button" className="btn btn-outline-secondary btn-sm" onClick={()=>{
          const next = new Date(Math.max(Date.now(),Date.parse(item.arrivesAt)||0));
          next.setDate(next.getDate()+days);
          next.setSeconds(0,0);
          setDraft({...item,arrivesAt:next.toISOString()});
        }}>+ {days} {days===1?'day':'days'}</button>)}
      </div>
      <div className="bg-light rounded p-3">
        <strong>{expired ? 'No new launches scheduled' : arrived ? 'It’s here!' : 'Countdown to launch'}</strong>
        <div>{item.heading}</div>
        <small>{item.mailEnabled ? 'Active newsletter subscribers receive an email at launch.' : 'Subscriptions are open. Connect outgoing mail to enable delivery.'}</small>
      </div>
      <button className="btn btn-primary" disabled={!draft || busy || !item.arrivesAt || !item.heading.trim()}>{busy?'Saving…':'Save launch'}</button>
    </form>
    <AdminConfirmDialog open={confirm} title={arrived && !expired ? 'Update the announcement?' : 'Update the launch?'}
      message={item.heading + (expired ? ' will no longer appear on the launch page.' : arrived ? ' will show as available. The launch email is queued once per release.' : ' will launch on ' + new Date(item.arrivesAt).toLocaleString() + '.')}
      confirmLabel="Save launch" onCancel={()=>setConfirm(false)} onConfirm={save}/>
    <AdminToast message={feedback} onClose={()=>setFeedback('')} tone={feedback === 'Launch updated.' ? 'success' : 'error'}/>
  </section>;
}
