import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

interface Issue { area:string; problem:string; occurrences:number; last_seen:string }

export function IssueList() {
  const { data, isError, refetch } = useQuery({
    queryKey:['site-issues'], queryFn:()=>apiFetch<Issue[]>('/api/admin/issues'), refetchInterval:60000,
  });
  return <section className="card shadow-sm border-0 mb-4">
    <div className="card-header bg-white d-flex justify-content-between align-items-center">
      <strong>Site errors · Super admin</strong>
      <button className="btn btn-light btn-sm" onClick={()=>refetch()}>Refresh</button>
    </div>
    {isError ? <p role="alert" className="p-3">Could not retrieve errors. Please retry.</p> :
      data?.length ? <div className="table-responsive" style={{maxHeight:340,overflow:'auto'}}>
        <table className="table table-sm mb-0">
          <thead><tr><th>Last seen</th><th>Area</th><th>Issue</th><th>Count this hour</th></tr></thead>
          <tbody>{data.map((row,i)=><tr key={i}>
            <td data-label="Last seen">{new Date(row.last_seen).toLocaleString()}</td>
            <td data-label="Area">{row.area}</td><td data-label="Issue">{row.problem}</td>
            <td data-label="Count">{row.occurrences}</td>
          </tr>)}</tbody>
        </table>
      </div> : <span className="p-3">{data?'No errors in the last 30 days.':'Checking for errors…'}</span>}
  </section>;
}
