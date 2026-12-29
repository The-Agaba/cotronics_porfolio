import React, { useEffect, useState } from 'react';

export const Preloader: React.FC<{ logoUrl?: string }> = ({ logoUrl }) => {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDone(true), 450);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className={`preloader ${done ? 'preloader-deactivate' : ''}`} aria-hidden={done}>
      {logoUrl ? (
        <img src={logoUrl} alt="CO-TRONICS" style={{ height: '56px', marginBottom: '18px' }} />
      ) : null}
      <div className="loader-box" role="status" aria-label="Loading" />
    </div>
  );
};
