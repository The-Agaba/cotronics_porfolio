import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { ArticleActions } from '../components/ArticleControls';
import type { BlogPost, SiteBundle } from '../types/site';
import { AdminConfirmDialog, AdminToast } from './AdminFeedback';
import { Preloader } from '../components/Preloader';
import { useWorkspaceTimeout } from './useWorkspaceTimeout';

export default function StaffPreview({bundle,children}:{
  bundle:SiteBundle; children:(site:SiteBundle)=>React.ReactNode;
}) {
  const client = useQueryClient();
  const {pathname} = useLocation();
  const navigate = useNavigate();
  const [pending,setPending] = useState<BlogPost|null>(null);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState<{message:string; tone:'success'|'error'}>();
  const {data,isError,isLoading} = useQuery({
    queryKey:['private-drafts'], retry:false, gcTime:0, refetchOnWindowFocus:'always', refetchInterval:30000,
    queryFn:()=>apiFetch<BlogPost[]>('/api/admin/preview/drafts',{cache:'no-store'}),
  });
  useWorkspaceTimeout(!!data);
  useEffect(()=>{
    document.title='Staff preview | CO-TRONICS';
    const robots = document.querySelector('meta[name="robots"]') || document.createElement('meta');
    robots.setAttribute('name','robots');
    robots.setAttribute('content','noindex, nofollow');
    if(!robots.isConnected) document.head.appendChild(robots);
  },[]);
  const remove = async () => {
    if (!pending || busy) return;
    setBusy(true);
    setPending(null);
    try {
      await apiFetch('/api/admin/content/blog/'+pending.id,{method:'DELETE'});
      if (pathname==='/blog/'+pending.slug) navigate('/blog',{replace:true});
      client.setQueryData<BlogPost[]>(['private-drafts'],list=>list?.filter(p=>p.id!==pending.id));
      client.setQueryData<SiteBundle>(['site-bundle'],site=>site && {...site, blogPosts:site.blogPosts.filter(p=>p.id!==pending.id)});
      client.invalidateQueries({queryKey:['site-bundle']});
      client.invalidateQueries({queryKey:['private-drafts']});
      setNotice({message:'Article removed.',tone:'success'});
    } catch (e) {
      setNotice({message:(e as Error).message,tone:'error'});
    } finally { setBusy(false); }
  };

  if (isLoading) return <Preloader pending/>;
  if (isError || !data) return <main className="p-4 text-center">
    <h1 className="h4">Staff preview unavailable</h1>
    <p>Sign in with an editor or super admin account to see drafts.</p>
    <a className="btn btn-danger me-2" href="/workspace/login">Sign in</a><a className="btn btn-light" href="/">Public site</a>
  </main>;
  const published = new Set(bundle.blogPosts.map(p=>p.id));
  const drafts = data.filter(post=>!published.has(post.id));
  return <ArticleActions.Provider value={post=>{if(!busy)setPending(post);}}>
    {children({...bundle,blogPosts:[...drafts,...bundle.blogPosts]})}
    <aside className="position-fixed start-0 bottom-0 m-2 d-flex align-items-center gap-2 rounded bg-white shadow p-2 border small"
      aria-label="Staff preview" style={{zIndex:1040,maxWidth:'calc(100vw - 54px)',flexWrap:'wrap'}}>
      <strong className="text-dark"><i className="bi bi-eye me-1"/>Staff preview</strong>
      <Link className="text-danger fw-bold" to="/blog">{drafts.length} {drafts.length===1?'draft':'drafts'}</Link>
      <a href={pathname.startsWith('/blog/') && drafts.some(p=>pathname==='/blog/'+p.slug)?'/blog':pathname}
        className="text-dark">Public site <i className="bi bi-box-arrow-up-right"/></a>
    </aside>
    <AdminConfirmDialog open={!!pending} destructive title={pending?.status==='DRAFT'?'Delete draft?':'Remove published article?'}
      message={'“'+pending?.title+'” will be removed from '+(pending?.status==='DRAFT'?'your drafts.':'the public site. Links in previously delivered emails will stop working.')}
      confirmLabel="Delete" onCancel={()=>setPending(null)} onConfirm={remove}/>
    <AdminToast message={notice?.message || null} tone={notice?.tone} onClose={()=>setNotice(undefined)}/>
  </ArticleActions.Provider>;
}
