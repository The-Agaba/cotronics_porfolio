import React from 'react';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

type Entry = {time:string; actor:string; area:string; action:string; level:keyof typeof colors};
const colors = {Error:'#ad1d23', Warning:'#ab4b00', Success:'#137342', Info:'#095dba', Debug:'#60656b'};
export function Logs() {
  const client = useQueryClient();
  const [confirm, setConfirm] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [notice, setNotice] = React.useState<{message:string; tone:'success'|'error'} | null>(null);
  async function deleteAll() {
    setConfirm(false);
    setDeleting(true);
    try {
      const {deleted} = await apiFetch<{deleted:number}>('/api/admin/logs', {method:'DELETE'});
      await client.cancelQueries({queryKey:['audit']});
      client.removeQueries({queryKey:['audit'],type:'inactive'});
      go(0);
      await client.invalidateQueries({queryKey:['audit']});
      setNotice({tone:'success',message:'Cleared '+deleted+' log records.'});
    } catch (error) {
      setNotice({tone:'error',message:'Could not clear logs. Refresh to check the records and try again.'});
    } finally { setDeleting(false); }
  }
  const [search, find] = React.useState('');
  const [level, filter] = React.useState('');
  const [source, select] = React.useState('');
  const [page, go] = React.useState(0);
  const params = new URLSearchParams({search,level,source,page:String(page)});
  const audit = useQuery({queryKey:['audit',page,level,source,search],queryFn:()=>apiFetch<{content:Entry[];last:boolean}>('/api/admin/logs?'+params),refetchInterval:60000});
  const rows = audit.data?.content || [];
  return <section>
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
      <h2 className="mb-0">Logs</h2>
      <button type="button" className="btn btn-outline-danger" disabled={deleting || !audit.data}
        onClick={()=>setConfirm(true)}>{deleting?'Clearing…':'Delete all logs'}</button>
    </div>
    <p>Account activity and system errors are automatically deleted after 30 days.</p>
    <AdminConfirmDialog open={confirm} destructive title="Delete all logs?" confirmLabel="Delete all logs"
      message="This permanently deletes all audit and system logs, including other pages and records hidden by filters. This cannot be undone."
      onCancel={()=>setConfirm(false)} onConfirm={deleteAll} />
    <AdminToast message={notice?.message || null} tone={notice?.tone} onClose={()=>setNotice(null)} />
    <div className="row g-2 mb-3">
      <div className="col-md-6"><input className="form-control" type="search" aria-label="Search logs" placeholder="Search by action, person or area" onChange={e=>{go(0);find(e.target.value);}} /></div>
      <div className="col-md-3"><select className="form-select" aria-label="Level" onChange={e=>{go(0);filter(e.target.value);}}><option value="">All levels</option>{Object.keys(colors).map(k=><option key={k}>{k}</option>)}</select></div>
      <div className="col-md-3"><select className="form-select" aria-label="Source" onChange={e=>{go(0);select(e.target.value);}}><option value="">All sources</option><option>System</option><option>Audit</option></select></div>
    </div>
    {(audit.isError) && <p role="alert">Some records could not load. Refresh to retry.</p>}
    <div className="table-responsive"><table className="table"><thead><tr>{['Time','Level','Source','Area','Action'].map(k=><th key={k}>{k}</th>)}</tr></thead>
      <tbody>{rows.map((x,i)=><tr key={i}><td data-label="Time">{new Date(x.time).toLocaleString()}</td>
        <td data-label="Level"><span className="badge" style={{background:colors[x.level]}}>{x.level}</span></td>
        <td data-label="Source">{x.actor}</td><td data-label="Area">{x.area.replace(/([a-z])([A-Z])/g,'$1 $2')}</td><td data-label="Action">{x.action.replace(/_/g,' ')}</td></tr>)}</tbody>
    </table></div>
    {!rows.length && <p>{audit.isLoading?'Loading logs…':'No matching records.'}</p>}
    <div className="d-flex align-items-center gap-2">
      <button className="btn btn-light" disabled={!page} onClick={()=>go(page-1)}>Previous</button>Page {page+1}
      <button className="btn btn-light" disabled={!audit.data||audit.data.last} onClick={()=>go(page+1)}>Next</button></div>
  </section>;
}
