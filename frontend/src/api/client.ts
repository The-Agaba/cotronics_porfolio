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
  const res = await fetch(url, { ...options, headers, credentials: 'include' });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      msg = err.message || err.error || msg;
    } catch {
      // ignore non-json
    }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

export const publicApi = {
  getSiteBundle: () => apiFetch<SiteBundle>('/api/public/site-bundle'),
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
