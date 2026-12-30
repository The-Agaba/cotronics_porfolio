import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MediaImage } from './MediaImage';

export function HomeLogo({src, name, height, onClick}: {
  src?: string; name: string; height: number; onClick?: () => void;
}) {
  const location=useLocation();
  const [run, replay] = useState(0);
  const assemble = run || (location.pathname==='/' && location.state?.assembleBrand);
  return <Link to="/" state={{assembleBrand:true}} className="d-inline-grid position-relative" onClick={() => { replay(n => n + 1); onClick?.(); }}>
    {src ? <span key={run} className={assemble ? 'brand-pieces moving' : 'brand-pieces'}>
      {[0,1,2].map(i => <MediaImage key={i} src={src} alt={i ? '' : name} loading="eager"
        style={{height, width:'auto', borderRadius:0}} />)}
    </span> : name}
  </Link>;
}
