import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../api/client';

export const AdminCompanyBrandingPage: React.FC = () => {
  const qc = useQueryClient();
  const { data: company } = useQuery({ queryKey: ['admin-company'], queryFn: () => apiFetch<any>('/api/admin/settings/company') });
  const { data: branding } = useQuery({ queryKey: ['admin-branding'], queryFn: () => apiFetch<any>('/api/admin/settings/branding') });

  const [cForm, setCForm] = useState<any>({});
  const [bForm, setBForm] = useState<any>({});
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { if (company) setCForm(company); }, [company]);
  useEffect(() => { if (branding) setBForm(branding); }, [branding]);

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/settings/company', { method: 'PUT', body: JSON.stringify(cForm) });
    qc.invalidateQueries({ queryKey: ['site-bundle'] });
    setMsg('Company profile saved!');
  };

  const saveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/settings/branding', { method: 'PUT', body: JSON.stringify(bForm) });
    qc.invalidateQueries({ queryKey: ['site-bundle'] });
    setMsg('Branding settings saved!');
  };

  return (
    <div className="d-flex flex-column gap-4">
      <h2>Company Profile &amp; Branding</h2>
      {msg && <div className="alert alert-success">{msg}</div>}

      <form onSubmit={saveCompany} className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Company Profile</h3>
        <div className="row g-3">
          <div className="col-md-6"><label className="form-label" htmlFor="company-input-0">Company Name</label><input id="company-input-0" className="form-control" value={cForm.name || ''} onChange={(e) => setCForm({ ...cForm, name: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label" htmlFor="company-input-1">Short Name</label><input id="company-input-1" className="form-control" value={cForm.shortName || ''} onChange={(e) => setCForm({ ...cForm, shortName: e.target.value })} /></div>
          <div className="col-md-3"><label className="form-label" htmlFor="company-input-2">Founding Year</label><input id="company-input-2" type="number" className="form-control" value={cForm.foundingYear || ''} onChange={(e) => setCForm({ ...cForm, foundingYear: Number(e.target.value) })} /></div>
          <div className="col-12"><label className="form-label" htmlFor="company-input-3">Tagline</label><input id="company-input-3" className="form-control" value={cForm.tagline || ''} onChange={(e) => setCForm({ ...cForm, tagline: e.target.value })} /></div>
          <div className="col-12"><label className="form-label" htmlFor="company-input-4">Overview</label><textarea id="company-input-4" rows={3} className="form-control" value={cForm.overview || ''} onChange={(e) => setCForm({ ...cForm, overview: e.target.value })} /></div>
          <div className="col-md-6"><label className="form-label" htmlFor="company-input-5">Vision</label><textarea id="company-input-5" rows={3} className="form-control" value={cForm.vision || ''} onChange={(e) => setCForm({ ...cForm, vision: e.target.value })} /></div>
          <div className="col-md-6"><label className="form-label" htmlFor="company-input-6">Mission</label><textarea id="company-input-6" rows={3} className="form-control" value={cForm.mission || ''} onChange={(e) => setCForm({ ...cForm, mission: e.target.value })} /></div>
          <div className="col-12"><label className="form-label" htmlFor="company-input-7">History</label><textarea id="company-input-7" rows={3} className="form-control" value={cForm.history || ''} onChange={(e) => setCForm({ ...cForm, history: e.target.value })} /></div>
          <div className="col-12"><label className="form-label" htmlFor="company-input-8">Core Philosophy (2050)</label><textarea id="company-input-8" rows={2} className="form-control" value={cForm.corePhilosophy || ''} onChange={(e) => setCForm({ ...cForm, corePhilosophy: e.target.value })} /></div>
          <div className="col-12"><button type="submit" className="btn text-white" style={{ background: '#AB1F23' }}>Save Company Profile</button></div>
        </div>
      </form>

      <form onSubmit={saveBranding} className="card border-0 shadow-sm p-4">
        <h3 className="h5 mb-3">Theme Colors &amp; Logos</h3>
        <div className="row g-3">
          <div className="col-md-4"><label className="form-label" htmlFor="company-input-9">Primary Color</label><input id="company-input-9" type="color" className="form-control form-control-color w-100" value={bForm.primaryColor || '#AB1F23'} onChange={(e) => setBForm({ ...bForm, primaryColor: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="company-input-10">Secondary Color (Navy)</label><input id="company-input-10" type="color" className="form-control form-control-color w-100" value={bForm.secondaryColor || '#041F3E'} onChange={(e) => setBForm({ ...bForm, secondaryColor: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="company-input-11">Accent Color (Orange)</label><input id="company-input-11" type="color" className="form-control form-control-color w-100" value={bForm.accentColor || '#F7921C'} onChange={(e) => setBForm({ ...bForm, accentColor: e.target.value })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="company-input-12">Light Logo Media ID</label><input id="company-input-12" type="number" className="form-control" value={bForm.logoLightId || ''} onChange={(e) => setBForm({ ...bForm, logoLightId: Number(e.target.value) })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="company-input-13">Dark Logo Media ID</label><input id="company-input-13" type="number" className="form-control" value={bForm.logoDarkId || ''} onChange={(e) => setBForm({ ...bForm, logoDarkId: Number(e.target.value) })} /></div>
          <div className="col-md-4"><label className="form-label" htmlFor="company-input-14">Favicon Media ID</label><input id="company-input-14" type="number" className="form-control" value={bForm.faviconId || ''} onChange={(e) => setBForm({ ...bForm, faviconId: Number(e.target.value) })} /></div>
          <div className="col-12"><label className="form-label" htmlFor="company-input-15">Hero Gradient CSS</label><input id="company-input-15" className="form-control" value={bForm.heroGradient || ''} onChange={(e) => setBForm({ ...bForm, heroGradient: e.target.value })} /></div>
          <div className="col-12"><button type="submit" className="btn text-white" style={{ background: '#041F3E' }}>Save Branding</button></div>
        </div>
      </form>
    </div>
  );
};
