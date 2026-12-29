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
it('saves a reminder on a browser without native notifications and offers no unavailable email action',()=>{
  vi.stubGlobal('Notification',undefined);
  renderPage(3600);
  fireEvent.click(screen.getByRole('button',{name:/remind me/i}));
  expect(localStorage.getItem('cotronics-launch')).toBe('a');
  expect(screen.getByRole('button',{name:/saved/i})).toBeDisabled();
  expect(screen.queryByRole('textbox')).toBeNull();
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
