import React, { useEffect, useState } from 'react';

export const Preloader: React.FC<{ logoUrl?: string; pending?: boolean }> = ({ logoUrl, pending }) => {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (pending) return;
    const t = setTimeout(() => setDone(true), 450);
    return () => clearTimeout(t);
  }, [pending]);

  return (
    <div className={`preloader ${done ? 'preloader-deactivate' : ''}`} aria-hidden={done}>
      {logoUrl ? (
        <img src={logoUrl} alt="CO-TRONICS" style={{ height: '56px', marginBottom: '58px' }} />
      ) : null}
      <div className="loader-box" role="status" aria-label="Loading" />
    </div>
  );
};
