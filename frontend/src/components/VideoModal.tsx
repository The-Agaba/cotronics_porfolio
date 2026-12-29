import React from 'react';

export const VideoModal: React.FC<{ url: string | null; onClose: () => void }> = ({ url, onClose }) => {
  if (!url) return null;
  const embedUrl = url.includes('watch?v=') ? url.replace('watch?v=', 'embed/') : url;
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ background: 'rgba(2, 17, 36, 0.85)', zIndex: 9999 }}
      onClick={onClose}
    >
      <div className="position-relative w-100" style={{ maxWidth: '860px', padding: '16px' }} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="btn btn-light btn-sm position-absolute top-0 end-0 m-2"
          onClick={onClose}
          aria-label="Close Video"
        >
          ✕
        </button>
        <div className="ratio ratio-16x9 bg-dark rounded overflow-hidden">
          <iframe src={embedUrl} title="CO-TRONICS Video" allowFullScreen />
        </div>
      </div>
    </div>
  );
};
