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
  return Math.max(0, Math.ceil((deadline - now) / 1000));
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
    if (campaign === data.campaign) {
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
  const [saved, setSaved] = useState(readReminder);
  useEffect(() => { setMessage(''); }, [data?.campaign]);

  async function remind() {
    if (!data) return;
    try {
      localStorage.setItem(reminderKey, data.campaign);
      window.dispatchEvent(new Event('launch-reminder'));
      setSaved(data.campaign);
      setMessage('Your reminder will appear on this browser when the site is open or when you return.');
    } catch { setMessage('Allow storage in this browser to save your reminder.'); return; }
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch { /* In-page alerts work independently. */ }
    }
  }

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    if (!data || busy) return;
    setBusy(true);
    try {
      const reply = await apiFetch<{message:string}>('/api/public/launch/notify', {
        method: 'POST', body: JSON.stringify({ email, campaign: data.campaign }),
      });
      setMessage(reply.message);
      setEmail('');
    } catch (e) { setMessage((e as Error).message); } finally { setBusy(false); }
  }

  return <main className="launch-screen">
    <div>
      <Link to="/"><img src={bundle.branding.logoLightUrl} alt="CO-TRONICS home" height="60" /></Link>
      {!data && (isError ? <p role="alert">Launch details are unavailable. <button className="btn btn-light" onClick={() => refetch()}>Try again</button></p> : <p>Loading launch details…</p>)}
      {data && <>
        <div className="launch-head" aria-live="polite">
          {remaining === 0 ? <><Confetti /><strong>It’s here!</strong></> : <span>Coming soon</span>}
          <h1>{data.heading}</h1>
        </div>
        <p>{data.description || bundle.company.tagline}</p>
        {remaining > 0 ? <>
          <div className="launch-clock" role="timer">
            {[Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60].map((v,i) =>
              <div key={i}><b>{String(v).padStart(2,'0')}</b>{['Days','Hours','Minutes','Seconds'][i]}</div>)}
          </div>
          <time dateTime={data.arrivesAt}>{new Date(data.arrivesAt).toLocaleString(undefined, {dateStyle:'long',timeStyle:'short'})}</time>
          {data.mailEnabled && <form className="signup-form d-flex gap-2 mt-3" onSubmit={subscribe}>
            <input type="email" maxLength={160} required autoComplete="email" className="form-control" aria-label="Email address" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/>
            <button className="btn btn-danger text-nowrap" disabled={busy}>Email me at launch</button>
          </form>}
          <button className="btn btn-outline-light mt-3 d-block mx-auto" disabled={saved === data.campaign} onClick={remind}>
            <i className="bi bi-bell me-2" />{saved === data.campaign ? 'Reminder saved' : 'Remind me in this browser'}
          </button>
          <small role="status" className="d-block mt-2">{message || 'Browser reminders work while this site is open or on your next visit.'}</small>
        </> : <Link className="btn btn-light mt-3" to="/portfolio">Explore our work</Link>}
      </>}
      <Link className="d-block text-white mt-4" to="/">Back to home</Link>
    </div>
  </main>;
}
