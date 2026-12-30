import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiFetch } from '../api/client';

export function UnsubscribePage() {
  const token = useLocation().hash.slice(1);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const unsubscribe = async () => {
    setBusy(true);
    setError('');
    try {
      const reply = await apiFetch<{message:string}>('/api/public/newsletter/unsubscribe',{method:'POST',body:JSON.stringify({token})});
      setMessage(reply.message);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return <main className="min-vh-100 d-grid p-3 bg-light" style={{placeItems:'center'}}>
    <section className="card p-4 border-0 shadow-sm" style={{maxWidth:460}}>
      <h1 className="h4">CO-TRONICS newsletter</h1>
      {message ? <p role="status">{message}</p> : !/^[a-f0-9-]{36}$/i.test(token) ? <p>Please open the link from your latest newsletter.</p> : <>
        <p>Stop emails about launches, new articles and company news?</p>
        {error && <p role="alert">{error}</p>}
        <button className="btn btn-danger" disabled={busy} onClick={unsubscribe}>Unsubscribe</button>
      </>}
      <Link className="mt-3 text-center" to="/">Back to home</Link>
    </section>
  </main>;
}
