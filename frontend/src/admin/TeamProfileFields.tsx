import { ImageUpload } from './ImageUpload';
import React from 'react';
import { Portrait } from '../components/Portrait';
import { WhatsAppNumber } from './WhatsAppNumber';
import './TeamProfileFields.css';

type Links = Record<string, string>;
type Props = {
  media: { id: number; publicUrl: string; originalFilename: string }[];
  photoId?: number;
  links: Links;
  onPhoto: (id: number | null) => void;
  onLinks: (links: Links) => void;
};

export function TeamProfileFields({media, photoId, links, onPhoto, onLinks}: Props) {
  return <div className="team-editor">
    <div className="team-fields">
      <div><div className="team-picture">
        <Portrait src={media.find(m => m.id === photoId)?.publicUrl} alt="Profile preview" />
        <label>Profile photo
          <select className="form-select" value={photoId ?? ''} onChange={e => onPhoto(Number(e.target.value) || null)}>
            <option value="">Default silhouette</option>
            {media.filter(m => !/\.pdf$/i.test(m.originalFilename)).map(m =>
              <option key={m.id} value={m.id}>{/placeholder-team/i.test(m.originalFilename) ? 'Team silhouette' : m.originalFilename}</option>)}
          </select>
        </label>
      </div>
      <ImageUpload portrait label="profile photo" onSelect={asset => onPhoto(asset.id)} />
      </div>
      <label><span><i className="bi bi-whatsapp" /> WhatsApp number <small>Required</small></span>
        <WhatsAppNumber id="team-phone" value={links.whatsapp} onChange={whatsapp => onLinks({...links, whatsapp})} />
      </label>
      {['LinkedIn', 'Instagram'].map(name => {
        const key = name.toLowerCase();
        return <label key={key}><span><i className={'bi bi-' + key} /> {name} <small>Optional</small></span>
          <input type="url" className="form-control" placeholder="https://..." value={links[key] || ''}
            onChange={e => onLinks({...links, [key]: e.target.value})} />
        </label>;
      })}
    </div>
    <p className="small text-muted mb-0 mt-3">For WhatsApp, enter a Tanzanian mobile number or include the country code. We’ll create the chat link.</p>
  </div>;
}
