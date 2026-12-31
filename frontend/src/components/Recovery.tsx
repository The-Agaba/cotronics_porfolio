import React from 'react';

let lastReport = 0;
export function reportIssue(problem: 'RENDER'|'CONNECTION'|'RESPONSE'|'SCRIPT'|'IMAGE') {
  if (Date.now()-lastReport < 5000) return;
  lastReport = Date.now();
  const path = location.pathname.split('/')[1] === 'workspace' ? 'admin' : location.pathname.split('/')[1] || 'home';
  const area = path === 'coming-soon' ? 'LAUNCH' :
    ['home','blog','team','portfolio','services','contact','admin'].includes(path) ? path.toUpperCase() : 'OTHER';
  fetch('/api/public/issues', { method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({area,problem}), keepalive:true }).catch(()=>{});
}

export function showProblem(message: string) {
  window.dispatchEvent(new CustomEvent('site-problem',{detail:message}));
}

export function ProblemNotice() {
  const [notice, setNotice] = React.useState('');
  React.useEffect(()=>{
    let timeout = 0;
    const notify = (event: Event) => {
      setNotice((event as CustomEvent<string>).detail);
      clearTimeout(timeout);
      timeout = window.setTimeout(()=>setNotice(''), 6000);
    };
    const unexpected = () => {
      reportIssue('SCRIPT');
      showProblem('That action could not be completed. Try again or reload the page.');
    };
    const failedImage = (e:Event) => { if (e.target instanceof HTMLImageElement) reportIssue('IMAGE'); };
    window.addEventListener('error', failedImage, true);
    window.addEventListener('error', unexpected);
    window.addEventListener('unhandledrejection',unexpected);
    window.addEventListener('site-problem',notify);
    return ()=>{
      clearTimeout(timeout);
      window.removeEventListener('error',failedImage,true);
      window.removeEventListener('error',unexpected);
      window.removeEventListener('unhandledrejection',unexpected);
      window.removeEventListener('site-problem',notify);
    };
  },[]);
  return notice ? <div className="admin-toast admin-toast-error" role="alert">
    {notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div> : null;
}

export function RetryPage() {
  return <main className="min-vh-100 d-grid text-center p-4" style={{placeItems:'center'}}>
    <div>
      <h1 className="h3">We couldn’t load this page</h1>
      <p>Please check your connection or try again in a moment.</p>
      <button className="btn btn-danger" onClick={()=>window.location.reload()}>Try again</button>
    </div>
  </main>;
}

export class Recovery extends React.Component<React.PropsWithChildren, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  componentDidCatch() { reportIssue('RENDER'); }
  render() { return this.state.failed ? <RetryPage/> : this.props.children; }
}
