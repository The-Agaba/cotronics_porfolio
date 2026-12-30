import React from 'react';

export function numberForEdit(value = '') {
  if (!value) return '';
  let phone = value.trim();
  if (/^https?:/i.test(phone)) {
    try {
      const url = new URL(phone);
      if (url.hostname === 'wa.me') phone = url.pathname.slice(1);
      else if (['api.whatsapp.com', 'web.whatsapp.com', 'www.whatsapp.com'].includes(url.hostname))
        phone = url.searchParams.get('phone') || '';
      else return '';
    } catch { return ''; }
  }
  return /^\+?[\d ()-]+$/.test(phone) ? phone.trim() : '';
}

export function WhatsAppNumber({id, value, onChange}: {
  id: string; value?: string; onChange: (number: string) => void;
}) {
  return <input id={id} className="form-control" type="tel" inputMode="tel" required
    aria-label="WhatsApp number" placeholder="0712 345 678" maxLength={25}
    pattern={String.raw`\+?[0-9 \(\)\-]{8,25}`} title="Use a Tanzanian mobile number or include the country code."
    value={value || ''} onChange={e => onChange(e.target.value)} />;
}
