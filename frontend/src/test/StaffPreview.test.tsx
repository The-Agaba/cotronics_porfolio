import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import StaffPreview from '../admin/StaffPreview';
import { ArticleControls } from '../components/ArticleControls';
import { SiteBundle } from '../types/site';

afterEach(()=>vi.unstubAllGlobals());

const draft={id:73,title:'Inside our workshop',slug:'workshop',status:'DRAFT'};
const published={id:99,title:'Public article',slug:'public'};
function renderPreview() {
  const client = new QueryClient();
  const site = {blogPosts:[published]} as SiteBundle;
  client.setQueryData(['site-bundle'],site);
  render(<MemoryRouter initialEntries={['/workspace/preview/blog']} basename="/workspace/preview">
    <QueryClientProvider client={client}>
      <StaffPreview bundle={site}>
        {preview=>preview.blogPosts.map(p=><ArticleControls key={p.id} post={p}/>)}
      </StaffPreview>
    </QueryClientProvider>
  </MemoryRouter>);
  return client;
}

it('isolates a draft from the public cache and requires confirmation for removal', async ()=>{
  const fetch=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify([draft])))
    .mockResolvedValueOnce(new Response(null,{status:204}))
    .mockResolvedValueOnce(new Response('[]'));
  vi.stubGlobal('fetch',fetch);
  const client=renderPreview();
  expect(await screen.findByText('Draft')).toBeInTheDocument();
  expect(screen.getByText('Published')).toBeInTheDocument();
  expect(client.getQueryData<SiteBundle>(['site-bundle'])?.blogPosts).toEqual([published]);
  fireEvent.click(screen.getByRole('button',{name:'Delete Inside our workshop'}));
  expect(fetch).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'Delete'}));
  await waitFor(()=>expect(screen.queryByText('Draft')).toBeNull());
  expect(fetch.mock.calls[1][0]).toBe('/api/admin/content/blog/73');
  expect(fetch.mock.calls[1][1].method).toBe('DELETE');
});

it('shows a safe sign-in prompt on a private route without a valid staff session',async ()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('{}',{status:401})));
  renderPreview();
  expect(await screen.findByText('Staff preview unavailable')).toBeInTheDocument();
  expect(screen.queryByText('Draft')).toBeNull();
  expect(screen.queryByText('Published')).toBeNull();
});
