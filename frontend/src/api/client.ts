import { reportIssue, showProblem } from '../components/Recovery';
import { PortfolioItem, SiteBundle } from '../types/site';

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const method = (options.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const xsrf = getCookie('XSRF-TOKEN');
    if (xsrf) {
      headers.set('X-XSRF-TOKEN', xsrf);
    }
  }
  let res: Response;
  try {
    res = await fetch(url, { ...options, headers, credentials: 'include',
      signal: options.signal || AbortSignal.timeout?.(30000) });
  } catch {
    const msg = 'We could not reach the site. Check your connection and try again.';
    reportIssue('CONNECTION');
    showProblem(msg);
    throw new Error(msg);
  }
  if (!res.ok) {
    if (res.status === 401 && (url.startsWith('/api/admin/') || url === '/api/auth/activity' || url === '/api/auth/alerts') && location.pathname.startsWith('/workspace/')) {
      location.replace('/workspace/login?expired=1');
    }
    let msg = res.status === 413 ? 'Choose a smaller file and try again.' :
      res.status === 429 ? 'Please wait a minute before trying again.' :
      res.status === 403 ? 'You do not have access. Sign in again if your session expired.' :
      'We could not complete that request. Please try again shortly.';
    try {
      const err = await res.json();
      if (res.status < 500 && typeof err.message === 'string') msg = err.message;
    } catch {
      // ignore non-json
    }
    if (res.status >= 500 || (method === 'GET' && url.startsWith('/api/admin/'))) showProblem(msg);
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  try {
    const text = await res.text();
    return text ? JSON.parse(text) as T : undefined as T;
  } catch {
    reportIssue('RESPONSE');
    const message = 'We received an incomplete response. Refresh to check the latest changes.';
    showProblem(message);
    throw new Error(message);
  }
}

export const publicApi = {
  getSiteBundle: () => apiFetch<SiteBundle>('/api/public/site-bundle', {signal: AbortSignal.timeout?.(75000)}),
  getService: (slug: string) => apiFetch<any>(`/api/public/services/${encodeURIComponent(slug)}`),
  getPortfolioItem: (slug: string) => apiFetch<PortfolioItem>(`/api/public/portfolio/${encodeURIComponent(slug)}`),
  getPosts: (q = '', page = 0) => apiFetch<any>(`/api/public/posts?q=${encodeURIComponent(q)}&page=${page}`),
  getPost: (slug: string) => apiFetch<any>(`/api/public/posts/${encodeURIComponent(slug)}`),
  submitInquiry: (data: Record<string, string>) =>
    apiFetch<{ message: string }>('/api/public/inquiries', { method: 'POST', body: JSON.stringify(data) }),
  subscribeNewsletter: (email: string, website = '') =>
    apiFetch<{ message: string }>('/api/public/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email, website }),
    }),
  changeComment: (slug: string, id: number, text?: string) =>
    apiFetch<{ message: string }>(`/api/public/posts/${encodeURIComponent(slug)}/comments/${id}`, {
      method: text == null ? 'DELETE' : 'PUT',
      body: text == null ? undefined : JSON.stringify({ commentText: text }),
    }),
  submitComment: (slug: string, data: Record<string, string>) =>
    apiFetch<{ message: string }>(`/api/public/posts/${encodeURIComponent(slug)}/comments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
