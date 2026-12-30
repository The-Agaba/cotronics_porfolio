import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { ComingSoonPage, LaunchReminder } from '../components/Launch';
import { SiteBundle } from '../types/site';

const bundle = { branding:{logoLightUrl:'/logo.png'}, company:{tagline:'Local engineering'} } as SiteBundle;
function renderPage(seconds:number) {
  const client = new QueryClient();
  client.setQueryData(['launch'],{campaign:'a',serverTime:new Date().toISOString(),
    arrivesAt:new Date(Date.now()+seconds*1000).toISOString(),heading:'Prototype demo',mailEnabled:false});
  return render(<MemoryRouter><QueryClientProvider client={client}>
    <LaunchReminder/><ComingSoonPage bundle={bundle}/>
  </QueryClientProvider></MemoryRouter>);
}
beforeEach(()=>{
  const values = new Map<string,string>();
  vi.stubGlobal('localStorage', {
    getItem:(key:string)=>values.get(key) ?? null,
    setItem:(key:string,value:string)=>values.set(key,value),
    removeItem:(key:string)=>values.delete(key),
  });
});
afterEach(()=>{vi.unstubAllGlobals();});
it('asks for an email and joins the newsletter only after confirmation',async ()=>{
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({message:'You’re subscribed.'})));
  vi.stubGlobal('fetch',fetch);
  HTMLDialogElement.prototype.showModal = function(){ this.setAttribute('open',''); };
  HTMLDialogElement.prototype.close = function(){ this.removeAttribute('open'); };
  renderPage(3600);
  fireEvent.click(screen.getByRole('button',{name:'Notify me'}));
  expect(fetch).not.toHaveBeenCalled();
  fireEvent.change(screen.getByRole('textbox'),{target:{value:'test@example.org'}});
  fireEvent.click(screen.getByRole('button',{name:'Confirm subscription'}));
  expect(await screen.findByText('You’re subscribed.')).toBeInTheDocument();
  expect(fetch.mock.calls[0][0]).toBe('/api/public/launch/notify');
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({campaign:'a',email:'test@example.org',consent:true});
  expect(localStorage.getItem('cotronics-launch')).toBe('a');
  expect(screen.queryByRole('textbox')).toBeNull();
});
it('shows an empty state instead of stale launch news after 30 days',()=>{
  localStorage.setItem('cotronics-launch','a');
  renderPage(-31*86400);
  expect(screen.getByText('No new launches scheduled')).toBeInTheDocument();
  expect(screen.queryByText(/It’s here!/)).toBeNull();
  expect(screen.queryByText('Prototype demo')).toBeNull();
});
it('displays a due reminder once and replaces the clock with two sprays',async ()=>{
  const notification=vi.fn();
  vi.stubGlobal('Notification',Object.assign(notification,{permission:'granted'}));
  localStorage.setItem('cotronics-launch','a');
  const {container}=renderPage(-5);
  expect(await screen.findByRole('link',{name:/It’s here! Prototype demo/})).toBeInTheDocument();
  expect(screen.queryByRole('timer')).toBeNull();
  expect(container.querySelectorAll('.launch-burst i')).toHaveLength(56);
  expect(notification).toHaveBeenCalledTimes(1);
  expect(localStorage.getItem('cotronics-launch')).toBeNull();
});
