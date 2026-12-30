import { MediaImage } from './MediaImage';
import React, { useEffect, useState } from 'react';

export const Preloader: React.FC<{ logoUrl?: string; pending?: boolean }> = ({ logoUrl, pending }) => {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (pending) return;
    const t = setTimeout(() => setDone(true), 650);
    return () => clearTimeout(t);
  }, [pending]);

  return (
    <div className={`preloader ${done ? 'preloader-deactivate' : ''}`} aria-hidden={done}>
      <MediaImage loading="eager" src={logoUrl || '/api/public/media/seed/logo-light.png'} alt="CO-TRONICS"
        style={{ height: '56px', marginBottom: '84px' }} />
      <div className="loader-box" role="status" aria-label="Loading" />
    </div>
  );
};
