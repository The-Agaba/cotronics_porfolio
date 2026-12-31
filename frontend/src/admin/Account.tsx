import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { AdminUserSession } from './AdminLayout';
import { apiFetch } from '../api/client';

export function Account() {
  const user = useOutletContext<AdminUserSession>();
  const [mode, change] = useState<'email'|'password'>('email');
  const [step, setStep] = useState<'start'|'current'|'new'|'done'>('start');
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function reset() { setError(''); setStep('start'); setTarget(''); }
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const password = mode==='password';
    const path = password?'users/change-password':step==='start'?'account/email':'account/verify';
    setError(''); setBusy(true);
    try {
      const result = await apiFetch<{step:'current'|'new'|'done'}>('/api/admin/'+path,{method:'POST',body:JSON.stringify(body)});
      setStep(password?'done':result.step);
    } catch(err:any) { setError(err.message || 'Unable to update your account. Please try again.'); }
    finally { setBusy(false); }
  }
  return <section style={{maxWidth:560}} className="mx-auto">
    <h2>My account</h2><p className="text-break">{user.email}</p>
    {step==='done' ? <div className="alert alert-success" role="status">Your {mode} has been changed. <a href="/workspace/login">Sign in again</a></div> :
    <div className="card border-0 shadow-sm p-4">
      <div className="btn-group mb-4">{(['email','password'] as const).map(m=>
        <button key={m} className={'btn '+(mode===m?'btn-dark':'btn-outline-dark')} aria-pressed={mode===m} disabled={busy}
          onClick={()=>{change(m);reset();}}>Change {m}</button>)}</div>
      <form key={mode+step} onSubmit={submit} className="d-grid gap-3">
        {step==='start' ? <>
          <label>Current password<input className="form-control" name="currentPassword" type="password" required autoComplete="current-password" /></label>
          {mode==='email' ? <label>New email address<input type="email" className="form-control" name="email" required value={target} onChange={e=>setTarget(e.target.value)} /></label>
            : <label>New password<input type="password" name="newPassword" className="form-control" minLength={8} required autoComplete="new-password" /><small>At least 8 characters</small></label>}
        </> : <label className="text-break">Enter the six-digit code sent to <strong>{step==='current'?user.email:target}</strong>
          <input name="code" className="form-control fs-4 text-center my-2" style={{letterSpacing:'.4em'}} required inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" />
          <small>Expires in 10 minutes.</small></label>}
        {error && <span role="alert" className="text-danger">{error}</span>}
        <button disabled={busy} className="btn btn-primary">{busy?'Please wait…':mode==='password'?'Update password':step==='start'?'Send code to current email':step==='current'?'Verify and send next code':'Confirm email change'}</button>
        {step!=='start' && <button type="button" className="btn btn-light" disabled={busy} onClick={reset}>Start again</button>}
      </form>
    </div>}
  </section>;
}
