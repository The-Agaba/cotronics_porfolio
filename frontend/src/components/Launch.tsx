import { MediaImage } from './MediaImage';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { SiteBundle } from '../types/site';
import '../styles/launch.css';

export interface Launch {
  campaign: string;
  revision: number;
  heading: string;
  description: string;
  arrivesAt: string;
  serverTime: string;
  mailEnabled: boolean;
}

const reminderKey = 'cotronics-launch';
export const launchLifetime = 30 * 86400;
function readReminder() {
  try { return localStorage.getItem(reminderKey); } catch { return null; }
}

export function useLaunch(enabled = true) {
  return useQuery({
    queryKey: ['launch'],
    queryFn: () => apiFetch<Launch>('/api/public/launch'),
    enabled, refetchInterval: 30000, staleTime: 5000,
  });
}

function useRemaining(launch?: Launch, syncedAt = 0) {
  const [now, setNow] = useState(Date.now);
  const deadline = launch ? syncedAt + Date.parse(launch.arrivesAt) - Date.parse(launch.serverTime) : Infinity;
  useEffect(() => {
    if (!launch) return;
    const tick = () => setNow(Date.now());
    tick();
    if (Date.now() >= deadline) return;
    const timer = setInterval(() => {
      tick();
      if (Date.now() >= deadline) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [launch, deadline]);
  return Math.ceil((deadline - now) / 1000);
}

export function LaunchReminder() {
  const [campaign, setCampaign] = useState(readReminder);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const sync = () => setCampaign(readReminder());
    window.addEventListener('storage', sync);
    window.addEventListener('launch-reminder', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('launch-reminder', sync);
    };
  }, []);
  const { data, dataUpdatedAt } = useLaunch(Boolean(campaign));
  const left = useRemaining(campaign ? data : undefined, dataUpdatedAt);
  useEffect(() => {
    if (!campaign || !data) return;
    if (campaign === data.campaign && left > 0) return;
    if (campaign === data.campaign && left > -launchLifetime) {
      setMessage(data.heading);
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try { new Notification('It’s here!', { body: data.heading, tag: campaign }); } catch { /* In-page alert stays visible. */ }
      }
    }
    try { localStorage.removeItem(reminderKey); } catch { /* Private browsing */ }
    setCampaign(null);
  }, [campaign, data, left]);
  if (!message) return null;
  return <aside className="admin-toast" role="status">
    <Link to="/coming-soon" className="text-white" onClick={() => setMessage('')}>It’s here! {message}</Link>
    <button type="button" onClick={() => setMessage('')} aria-label="Dismiss notification">×</button>
  </aside>;
}

function Confetti() {
  return <div aria-hidden="true" className="launch-burst">
    {[-1, 1].map(side => Array.from({length: 28}, (_, i) =>
      <i key={side + '-' + i} style={{
        left: side === 1 ? '3%' : '97%', '--flight': side * (12 + (i * 17) % 37) + 'cqw',
        '--height': -(28 + i * 19 % 112) + 'px', '--turn': side * (i * 73 % 860) + 'deg',
        animationDelay: (i * 53 % 680) + 'ms'
      } as React.CSSProperties} />))}
  </div>;
}

export function ComingSoonPage({bundle}: {bundle: SiteBundle}) {
  const {data, dataUpdatedAt, isError, refetch} = useLaunch();
  const remaining = useRemaining(data, dataUpdatedAt);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const dialog = React.useRef<HTMLDialogElement>(null);
  useEffect(() => { setMessage(''); dialog.current?.close(); }, [data?.campaign]);
  const expired = remaining <= -launchLifetime;

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    if (!data || busy) return;
    setBusy(true);
    setError('');
    try {
      const reply = await apiFetch<{message:string}>('/api/public/launch/notify', {
        method: 'POST', body: JSON.stringify({ email:email.trim(), campaign: data.campaign, consent:true }),
      });
      setMessage(reply.message);
      setEmail('');
      dialog.current?.close();
      try {
        localStorage.setItem(reminderKey, data.campaign);
        window.dispatchEvent(new Event('launch-reminder'));
      } catch { /* Email enrollment is independent of local storage. */ }
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  return <main className="launch-screen">
    <div>
      <Link to="/"><MediaImage loading="eager" src={bundle.branding.logoLightUrl} alt="CO-TRONICS home" height="60" /></Link>
      {!data && (isError ? <p role="alert">Launch details are unavailable. <button className="btn btn-light" onClick={() => refetch()}>Try again</button></p> : <p>Loading launch details…</p>)}
      {data && expired && <div className="launch-head">
        <span>Coming soon</span><h1>No new launches scheduled</h1>
        <p>Check back for our next release or explore our latest projects.</p>
        <Link className="btn btn-light mt-2" to="/portfolio">Explore our work</Link>
      </div>}
      {data && !expired && <>
        <div className="launch-head" aria-live="polite">
          {remaining <= 0 ? <><Confetti /><strong>It’s here!</strong></> : <span>Coming soon</span>}
          <h1>{data.heading}</h1>
        </div>
        <p>{data.description || bundle.company.tagline}</p>
        {remaining > 0 ? <>
          <div className="launch-clock" role="timer">
            {[Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60].map((v,i) =>
              <div key={i}><b>{String(v).padStart(2,'0')}</b>{['Days','Hours','Minutes','Seconds'][i]}</div>)}
          </div>
          <time dateTime={data.arrivesAt}>{new Date(data.arrivesAt).toLocaleString(undefined, {dateStyle:'long',timeStyle:'short'})}</time>
          <button className="btn btn-light mt-4 px-4 py-2 fw-bold" onClick={() => {setError(''); dialog.current?.showModal();}}>
            <i aria-hidden="true" className="bi bi-bell me-2" />Notify me
          </button>
          <small role="status" className="d-block mt-2">{message}</small>
          <dialog ref={dialog} className="newsletter-signup" aria-labelledby="signup-title">
            <form onSubmit={subscribe}>
              <button type="button" className="btn-close float-end" aria-label="Close" onClick={()=>dialog.current?.close()} />
              <i aria-hidden="true" className="bi bi-envelope-paper fs-3 text-danger"/>
              <h2 id="signup-title" className="h4 mt-2">Get the launch email</h2>
              <p>Join the CO-TRONICS newsletter for <strong>{data.heading}</strong>, new articles and company updates. Unsubscribe anytime.</p>
              <label className="w-100 fw-semibold">Email address
                <input type="email" maxLength={160} required autoComplete="email" className="form-control mt-2" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
              </label>
              {error && <p role="alert" className="text-danger mt-2">{error}</p>}
              <button className="btn btn-danger w-100 mt-3 py-2" disabled={busy}>{busy ? 'Subscribing…' : 'Confirm subscription'}</button>
            </form>
          </dialog>
        </> : <Link className="btn btn-light mt-3" to="/portfolio">Explore our work</Link>}
      </>}
      <Link className="d-block text-white mt-4" to="/">Back to home</Link>
    </div>
  </main>;
}
