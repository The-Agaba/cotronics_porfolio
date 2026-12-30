import React from 'react';
import {fireEvent, render, screen, within} from '@testing-library/react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {expect, it, vi} from 'vitest';
import {apiFetch} from '../api/client';
import {Logs} from '../admin/IssueList';

vi.mock('../api/client',()=>({apiFetch:vi.fn()}));

it('only clears all logs after confirmation, regardless of filters', async()=>{
  const api = vi.mocked(apiFetch);
  api.mockImplementation(async (_url, options) => options?.method==='DELETE'
    ? {deleted:7} : {content:[],last:true});
  render(<QueryClientProvider client={new QueryClient()}><Logs /></QueryClientProvider>);
  await screen.findByText('No matching records.');
  fireEvent.change(screen.getByLabelText('Source'),{target:{value:'Audit'}});
  await screen.findByText('No matching records.');
  const button=screen.getByRole('button',{name:'Delete all logs'});
  fireEvent.click(button);
  expect(screen.getByText(/hidden by filters/)).toBeVisible();
  fireEvent.click(screen.getByRole('button',{name:'Cancel'}));
  expect(api.mock.calls.some(([,opts])=>opts?.method==='DELETE')).toBe(false);
  fireEvent.click(button);
  fireEvent.click(within(screen.getByRole('dialog')).getByText('Delete all logs'));
  expect(await screen.findByText('Cleared 7 log records.')).toBeVisible();
  expect(api).toHaveBeenCalledWith('/api/admin/logs',{method:'DELETE'});
});
