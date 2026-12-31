import { useEffect } from 'react';
import { apiFetch } from '../api/client';

// Keep the editor alive while someone is typing. Background refreshes do not count.
export function useWorkspaceTimeout(active: boolean) {
  useEffect(() => {
    if (!active) return;
    let lastInput = Date.now();
    let lastSent = lastInput;
    const input = () => { lastInput = Date.now(); };
    const check = () => {
      if (Date.now() - lastInput >= 20 * 60_000) {
        window.location.replace('/workspace/login?expired=1');
      } else if (lastInput > lastSent && Date.now() - lastSent >= 60_000) {
        lastSent = Date.now();
        apiFetch('/api/auth/activity', {method:'POST'}).catch(() => {});
      }
    };
    const events = ['keydown','pointerdown','wheel','touchmove'];
    events.forEach(name => window.addEventListener(name, input, { passive:true }));
    const timer = window.setInterval(check, 10_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      events.forEach(name => window.removeEventListener(name, input));
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [active]);
}
