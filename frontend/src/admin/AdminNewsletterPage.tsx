import React, { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

interface Issue {
  subject: string;
  kind: 'BLOG' | 'LAUNCH' | 'MANUAL';
  created_at: string;
  recipients: number;
  sent: number;
  skipped: number;
}
interface Overview { active: number; enabled: boolean; history: Issue[] }
interface Subscriber { id: number; email: string; active: boolean; createdAt: string }
interface SubscriberPage { totalItems: number; totalPages: number; items: Subscriber[] }
const kinds = { BLOG:'New article', LAUNCH:'Launch', MANUAL:'Newsletter' };

export function AdminNewsletterPage() {
  const qc = useQueryClient();
  const [search,setSearch] = useState('');
  const [page,setPage] = useState(0);
  const [subject,setSubject] = useState('');
  const [body,setBody] = useState('');
  const [confirm,setConfirm] = useState<Subscriber | 'send' | null>(null);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState<{message:string; tone:'success'|'error'}>();
  const request = useRef('');
  const { data, isError, refetch } = useQuery({
    queryKey:['newsletters'], queryFn:()=>apiFetch<Overview>('/api/admin/newsletters'), refetchInterval:15000,
  });
  const subscribers = useQuery({
    queryKey:['admin-newsletter',search,page],
    queryFn:()=>apiFetch<SubscriberPage>('/api/admin/newsletter?size=12&page='+page+'&q='+encodeURIComponent(search.trim())),
  });

  async function commit() {
    if (!confirm || busy) return;
    setBusy(true);
    setConfirm(null);
    try {
      if (confirm === 'send') {
        request.current ||= crypto.randomUUID();
        const result = await apiFetch<{message:string}>('/api/admin/newsletters', {
          method:'POST',body:JSON.stringify({subject,body,requestId:request.current}),
        });
        request.current='';
        setSubject(''); setBody('');
        setNotice({message:result.message,tone:'success'});
      } else {
        await apiFetch('/api/admin/newsletter/'+confirm.id+'/unsubscribe',{method:'PATCH'});
        setNotice({message:'Subscription stopped.',tone:'success'});
        qc.invalidateQueries({queryKey:['admin-newsletter']});
        qc.invalidateQueries({queryKey:['admin-dashboard']});
      }
      await refetch();
    } catch (error) {
      setNotice({message:(error as Error).message,tone:'error'});
    } finally { setBusy(false); }
  }

  return <div className="d-grid gap-4" style={{gridTemplateColumns:'minmax(0,1fr)',maxWidth:1150}}>
    <header className="d-flex flex-wrap align-items-center justify-content-between gap-2">
      <h2 className="mb-0">Newsletter</h2>
      {data && <span className="badge bg-light text-dark border p-2">{data.active} active {data.active===1?'subscriber':'subscribers'}</span>}
    </header>
    {isError && <button className="btn btn-light" onClick={()=>refetch()}>Retry loading newsletter</button>}
    {data && !data.enabled && <div className="alert alert-warning mb-0">Delivery is paused. Newsletters will stay queued until outgoing mail is connected.</div>}
    <div className="row g-3">
      <div className="col-xl-7">
        <form className="card p-4 shadow-sm border-0 h-100" onSubmit={e=>{e.preventDefault();setConfirm('send');}}>
          <h3 className="h5">Write an update</h3>
          <p className="small">Launches and newly published articles are emailed automatically.</p>
          <fieldset disabled={busy} className="d-grid gap-3" onChange={()=>{request.current='';}}>
            <label className="fw-semibold">Subject
              <input className="form-control mt-1" required value={subject} maxLength={150} onChange={e=>setSubject(e.target.value)} />
            </label>
            <label className="fw-semibold">Message
              <textarea className="form-control mt-1" rows={7} required maxLength={10000} value={body} onChange={e=>setBody(e.target.value)}/>
            </label>
            <small>A link to the website and an unsubscribe link are included automatically.</small>
            <button className="btn btn-danger" disabled={!data?.active || !subject.trim() || !body.trim()}>
              <i className="bi bi-send me-2"/>{busy?'Please wait…':'Review newsletter'}
            </button>
          </fieldset>
        </form>
      </div>
      <div className="col-xl-5">
        <section className="card p-4 shadow-sm border-0 h-100">
          <h3 className="h5">Recent deliveries</h3>
          <div style={{maxHeight:380,overflow:'auto',overflowWrap:'anywhere'}}>
            {data?.history.length===0 && <p className="small">No newsletters yet.</p>}
            {data?.history.map((issue,i)=><div className="border-bottom py-2" key={i}>
              <small>{kinds[issue.kind]} · {new Date(issue.created_at).toLocaleDateString()}</small>
              <strong className="d-block">{issue.subject}</strong>
              <small>{issue.sent} sent · {issue.recipients-issue.sent-issue.skipped} queued · {issue.skipped} skipped</small>
            </div>)}
          </div>
        </section>
      </div>
    </div>
    <section className="card p-4 shadow-sm border-0">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <h3 className="h5 mb-0">Subscribers</h3>
        <a href="/api/admin/newsletter/export" className="btn btn-sm btn-outline-dark">Export subscribers</a>
      </div>
      <input type="search" className="form-control mb-3" aria-label="Search subscribers by email" placeholder="Search by email"
        value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/>
      {subscribers.isError ? <button className="btn btn-light" onClick={()=>subscribers.refetch()}>Retry loading subscribers</button> :
        subscribers.isLoading ? <p>Loading subscribers…</p> : !subscribers.data?.items.length ? <p>No matching subscribers.</p> :
        <table className="table table-sm align-middle">
          <thead><tr><th>Email</th><th>Status</th><th>Joined</th><th/></tr></thead>
          <tbody>{subscribers.data.items.map(s=><tr key={s.id}>
            <td data-label="Email" style={{overflowWrap:'anywhere'}}>{s.email}</td>
            <td data-label="Status">{s.active?'Active':'Unsubscribed'}</td>
            <td data-label="Joined">{new Date(s.createdAt).toLocaleDateString()}</td>
            <td data-actions="">{s.active && <button disabled={busy} className="btn btn-sm btn-outline-danger" onClick={()=>setConfirm(s)}>Unsubscribe</button>}</td>
          </tr>)}</tbody>
        </table>}
      {subscribers.data && subscribers.data.totalPages>1 && <div className="d-flex gap-3 align-items-center">
        <button className="btn btn-light" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
        <span>{page+1} / {subscribers.data.totalPages}</span>
        <button className="btn btn-light" disabled={page+1>=subscribers.data.totalPages} onClick={()=>setPage(page+1)}>Next</button>
      </div>}
    </section>
    {confirm === 'send' && <div className="admin-confirm-backdrop">
      <section role="dialog" aria-modal="true" aria-label="Review newsletter" className="admin-confirm-dialog" style={{maxHeight:'86dvh',overflow:'auto',overflowWrap:'anywhere'}}>
        <small>{data?.enabled?'Send to':'Queue for'} {data?.active} active {data?.active===1?'subscriber':'subscribers'}</small>
        <h3 className="h5 mt-2">{subject}</h3>
        <p style={{whiteSpace:'pre-wrap'}}>{body}</p>
        <small>Each subscriber gets a separate email. Sending cannot be undone.</small>
        <div className="d-flex gap-2 mt-3 justify-content-end">
          <button className="btn btn-light" onClick={()=>setConfirm(null)}>Edit</button>
          <button className="btn btn-danger" onClick={commit}>{data?.enabled?'Send newsletter':'Queue newsletter'}</button>
        </div>
      </section>
    </div>}
    {confirm && confirm!=='send' && <AdminConfirmDialog open title="Unsubscribe this reader?" destructive
      message={confirm.email+' will stop receiving newsletters, including launch and article updates.'}
      confirmLabel="Unsubscribe" onCancel={()=>setConfirm(null)} onConfirm={commit}/>}
    <AdminToast message={notice?.message||null} tone={notice?.tone} onClose={()=>setNotice(undefined)}/>
  </div>;
}
