import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import type { FaqItem } from '../types/site';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';

type Faq = FaqItem & { status: 'PUBLISHED' | 'DRAFT'; sortOrder: number };
type Draft = Omit<Faq, 'id'> & { id?: number };
type Page = { items: Faq[]; totalItems: number; totalPages: number };
const endpoint = '/api/admin/content/faqs';

export function AdminFaqPage() {
  const client = useQueryClient();
  const [search,setSearch] = useState('');
  const [page,setPage] = useState(0);
  const [draft,setDraft] = useState<Draft | null>(null);
  const [remove,setRemove] = useState<Faq | null>(null);
  const [confirm,setConfirm] = useState(false);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState<{ message:string; tone:'error'|'success' }>();
  const {data,isLoading,isError,refetch} = useQuery({
    queryKey:['admin-faqs',search.trim(),page],
    queryFn:()=>apiFetch<Page>(endpoint+'?size=12&page='+page+'&q='+encodeURIComponent(search.trim())),
  });

  function edit(faq?: Faq) {
    setDraft(faq ? { id:faq.id, question:faq.question, answer:faq.answer, status:faq.status,
      sortOrder:faq.sortOrder, category:faq.category || 'General' } :
      {question:'',answer:'',category:'General',sortOrder:(data?.totalItems || 0)+1,status:'PUBLISHED'});
    requestAnimationFrame(()=>document.getElementById('faq-question')?.focus());
  }

  async function commit() {
    if (busy || (!remove && !draft)) return;
    setBusy(true);
    setConfirm(false);
    setRemove(null);
    try {
      if (remove) {
        await apiFetch(endpoint+'/'+remove.id,{method:'DELETE'});
        if (page>0 && data?.items.length===1) setPage(page-1);
        setNotice({message:'FAQ deleted.',tone:'success'});
      } else if (draft) {
        await apiFetch(endpoint,{method:'POST',body:JSON.stringify(draft)});
        setNotice({message:draft.status==='DRAFT'?'Draft saved.':'FAQ published.',tone:'success'});
        setDraft(null);
        setSearch('');
        setPage(0);
      }
      await Promise.all([
        client.invalidateQueries({queryKey:['admin-faqs']}),
        client.invalidateQueries({queryKey:['site-bundle']}),
      ]);
    } catch (error) {
      setNotice({message:(error as Error).message,tone:'error'});
    } finally { setBusy(false); }
  }

  return <section style={{maxWidth:940}}>
    <header className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <div>
        <h2 className="mb-0">FAQs</h2>
        <a href="/faq" target="_blank" rel="noreferrer" className="small text-danger fw-semibold">
          View public FAQs <i aria-hidden="true" className="bi bi-box-arrow-up-right"/>
        </a>
      </div>
      {!draft && <button className="btn btn-danger" disabled={busy} onClick={()=>edit()}>
        <i aria-hidden="true" className="bi bi-plus-lg me-2"/>Add FAQ
      </button>}
    </header>
    {draft ? <form className="card shadow-sm border-0 p-4" onSubmit={e=>{e.preventDefault();setConfirm(true);}}>
      <h3 className="h5 mb-3">{draft.id?'Edit FAQ':'New FAQ'}</h3>
      <fieldset disabled={busy} className="d-grid gap-3">
        <label className="fw-bold">Question
          <input id="faq-question" className="form-control mt-1" required maxLength={500} value={draft.question}
            onChange={e=>setDraft({...draft,question:e.target.value})}/>
        </label>
        <label className="fw-bold">Answer
          <textarea className="form-control mt-1" rows={6} required value={draft.answer}
            onChange={e=>setDraft({...draft,answer:e.target.value})}/>
        </label>
        <div className="row g-3">
          <label className="col-md-5 fw-bold">Category
            <input className="form-control mt-1" maxLength={120} placeholder="General" value={draft.category || ''}
              onChange={e=>setDraft({...draft,category:e.target.value})}/>
          </label>
          <label className="col-6 col-md-3 fw-bold">Order
            <input type="number" min={0} max={2147483647} required className="form-control mt-1" value={draft.sortOrder}
              onChange={e=>setDraft({...draft,sortOrder:Number(e.target.value)})}/>
          </label>
          <label className="col-6 col-md-4 fw-bold">Visibility
            <select className="form-select mt-1" value={draft.status}
              onChange={e=>setDraft({...draft,status:e.target.value as Faq['status']})}>
              <option value="PUBLISHED">Published</option><option value="DRAFT">Draft</option>
            </select>
          </label>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button type="submit" className="btn btn-primary" disabled={!draft.question.trim() || !draft.answer.trim()}>
            {busy?'Saving…':'Save FAQ'}
          </button>
          <button type="button" className="btn btn-light" onClick={()=>setDraft(null)}>Cancel</button>
        </div>
      </fieldset>
    </form> : <>
      <input aria-label="Search FAQs" type="search" className="form-control mb-3" placeholder="Search questions and answers"
        value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/>
      {isError ? <button className="btn btn-light" onClick={()=>refetch()}>Retry loading FAQs</button> :
        isLoading ? <p>Loading FAQs…</p> : !data?.items.length ? <p>{search?'No matching FAQs.':'No FAQs yet.'}</p> :
        <div className="list-group shadow-sm">
          {data.items.map(faq=><article key={faq.id} className="list-group-item d-flex flex-column flex-md-row align-items-md-start gap-3 p-3 p-lg-4">
            <div className="flex-grow-1" style={{minWidth:0,overflowWrap:'anywhere'}}>
              <div className="d-flex gap-2 align-items-center mb-2 small">
                <span className={faq.status==='DRAFT'?'badge text-bg-warning':'badge text-bg-success'}>{faq.status==='DRAFT'?'Draft':'Published'}</span>
                <span className="text-muted">{faq.category}</span>
              </div>
              <h3 className="h5 mb-1">{faq.question}</h3>
              <p className="mb-0 small" style={{whiteSpace:'pre-line'}}>{faq.answer}</p>
            </div>
            <div className="d-flex gap-2 flex-shrink-0">
              <button className="btn btn-sm btn-outline-dark" disabled={busy} onClick={()=>edit(faq)}>Edit</button>
              <button className="btn btn-sm btn-outline-danger" disabled={busy} onClick={()=>setRemove(faq)}>Delete</button>
            </div>
          </article>)}
        </div>}
      {data && data.totalPages>1 && <div className="d-flex gap-3 mt-3 align-items-center">
        <button className="btn btn-light" disabled={page===0} onClick={()=>setPage(page-1)}>Previous</button>
        <span>{page+1} / {data.totalPages}</span>
        <button className="btn btn-light" disabled={page+1>=data.totalPages} onClick={()=>setPage(page+1)}>Next</button>
      </div>}
    </>}
    <AdminConfirmDialog open={confirm || !!remove} destructive={!!remove}
      title={remove?'Delete this FAQ?':draft?.status==='DRAFT'?'Save as a draft?':'Publish this FAQ?'}
      message={'“'+(remove?.question || draft?.question || '')+'” '+(remove?'and its answer will be removed.':
        draft?.status==='DRAFT'?'and its answer will only be visible to editors and super admins.':'and its answer will be visible on the public FAQ page.')}
      confirmLabel={remove?'Delete FAQ':draft?.status==='DRAFT'?'Save draft':'Publish'}
      onCancel={()=>{setConfirm(false);setRemove(null);}} onConfirm={commit}/>
    <AdminToast message={notice?.message || null} tone={notice?.tone} onClose={()=>setNotice(undefined)}/>
  </section>;
}
