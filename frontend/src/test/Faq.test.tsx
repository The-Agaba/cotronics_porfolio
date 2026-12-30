import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { AdminFaqPage } from '../admin/AdminFaqPage';
import { FaqPage, PricingPage } from '../pages/SecondaryPages';
import type { SiteBundle } from '../types/site';

vi.mock('../components/Navbar',()=>({Navbar:()=>null}));
vi.mock('../components/Footer',()=>({Footer:()=>null}));
vi.mock('../components/PageBanner',()=>({PageBanner:()=>null}));
afterEach(()=>vi.unstubAllGlobals());

const faq = {id:4,question:'Do you ship?',answer:'Yes.',status:'PUBLISHED',sortOrder:1};
const bundle = {faqs:[faq],pricing:[]} as unknown as SiteBundle;

it('links negotiable package prices to the contact page',()=>{
  render(<MemoryRouter><PricingPage bundle={bundle}/></MemoryRouter>);
  expect(screen.getByText(/prices are negotiable/i)).toBeVisible();
  expect(screen.getByRole('link',{name:'Contact Us'})).toHaveAttribute('href','/contact');
});

it('expands and collapses answers with an accessible question',()=>{
  render(<MemoryRouter><FaqPage bundle={bundle}/></MemoryRouter>);
  const toggle=screen.getByRole('button',{name:faq.question});
  expect(toggle).toHaveAttribute('aria-expanded','true');
  fireEvent.click(toggle);
  expect(screen.getByText(faq.answer)).not.toBeVisible();
  fireEvent.click(toggle);
  expect(screen.getByText(faq.answer)).toBeVisible();
});

it('confirms edits and deletion, refreshes the FAQ list and invalidates the public page',async ()=>{
  const client = new QueryClient();
  client.setQueryData(['site-bundle'],bundle);
  let items=[faq];
  const fetch=vi.fn(async (_url:string,options:RequestInit)=>{
    if (options.method==='POST') items=[JSON.parse(String(options.body))];
    if (options.method==='DELETE') items=[];
    return new Response(JSON.stringify({items,totalItems:items.length,totalPages:1}));
  });
  vi.stubGlobal('fetch',fetch);
  render(<QueryClientProvider client={client}><AdminFaqPage/></QueryClientProvider>);
  fireEvent.click(await screen.findByRole('button',{name:'Edit'}));
  fireEvent.change(screen.getByLabelText('Question'),{target:{value:'Where do you ship?'}});
  fireEvent.change(screen.getByLabelText('Answer'),{target:{value:'Across Tanzania.'}});
  fireEvent.click(screen.getByRole('button',{name:'Save FAQ'}));
  expect(fetch).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('button',{name:'Publish'}));
  expect(await screen.findByRole('heading',{name:'Where do you ship?'})).toBeVisible();
  expect(screen.getByText('Across Tanzania.')).toBeVisible();
  await waitFor(()=>expect(screen.getByRole('button',{name:'Delete'})).toBeEnabled());
  expect(client.getQueryState(['site-bundle'])?.isInvalidated).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'Delete'}));
  fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
  expect(items).toHaveLength(1);
  fireEvent.click(screen.getByRole('button',{name:'Delete'}));
  fireEvent.click(screen.getByRole('button',{name:'Delete FAQ'}));
  await waitFor(()=>expect(screen.getByText('No FAQs yet.')).toBeInTheDocument());
  expect(fetch.mock.calls.some(([url,options])=>url.endsWith('/faqs/4')&&options.method==='DELETE')).toBe(true);
  fireEvent.click(screen.getByRole('button',{name:'Add FAQ'}));
  expect(screen.getByRole('button',{name:'Save FAQ'})).toBeDisabled();
});
