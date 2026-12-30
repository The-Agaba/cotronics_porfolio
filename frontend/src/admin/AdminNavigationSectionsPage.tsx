import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

export const AdminNavigationSectionsPage: React.FC = () => {
  const qc = useQueryClient();
  const { data: sections = [] } = useQuery({ queryKey: ['admin-sections'], queryFn: () => apiFetch<any[]>('/api/admin/settings/sections') });
  const { data: heroes = [] } = useQuery({ queryKey: ['admin-hero'], queryFn: () => apiFetch<any[]>('/api/admin/settings/hero') });

  const toggleSection = async (s: any) => {
    await apiFetch(`/api/admin/settings/sections/${s.id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...s, visible: !s.visible }),
    });
    qc.invalidateQueries({ queryKey: ['admin-sections'] });
    qc.invalidateQueries({ queryKey: ['site-bundle'] });
  };

  const updateHeroHeading = async (h: any, heading: string) => {
    await apiFetch('/api/admin/settings/hero', {
      method: 'POST',
      body: JSON.stringify({ ...h, heading }),
    });
    qc.invalidateQueries({ queryKey: ['admin-hero'] });
    qc.invalidateQueries({ queryKey: ['site-bundle'] });
  };

  return (
    <div className="d-flex flex-column gap-4">
      <h2>Hero &amp; Page Sections</h2>
      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Hero Banner</h3>
        {heroes.map((h) => (
          <div key={h.id} className="mb-3">
            <label htmlFor={`hero-${h.id}`} className="form-label fw-semibold">Main Hero Heading</label>
            <input id={`hero-${h.id}`}
              className="form-control"
              defaultValue={h.heading}
              onBlur={(e) => updateHeroHeading(h, e.target.value)}
            />
            <small className="text-muted">Changes save when you leave the field.</small>
          </div>
        ))}
      </div>

      <div className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Home Page Sections (Show / Hide)</h3>
        <table className="table table-sm mb-0">
          <thead><tr><th>Order</th><th>Section</th><th>Title</th><th>Visible</th><th>Action</th></tr></thead>
          <tbody>
            {sections.map((s) => (
              <tr key={s.id}>
                <td data-label="Order">{s.sortOrder}</td>
                <td data-label="Section"><span className="text-capitalize">{s.sectionKey.replace(/_/g,' ')}</span></td>
                <td data-label="Title">{s.title}</td>
                <td data-label="Visibility"><span className={`badge ${s.visible ? 'bg-success' : 'bg-secondary'}`}>{s.visible ? 'Visible' : 'Hidden'}</span></td>
                <td data-actions="">
                  <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => toggleSection(s)}>
                    {s.visible ? 'Hide' : 'Show'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
