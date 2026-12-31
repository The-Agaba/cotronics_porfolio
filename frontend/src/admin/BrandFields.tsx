import { ImageUpload } from './ImageUpload';
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api/client';
import { MediaImage } from '../components/MediaImage';

type Asset = { id:number; mimeType:string; publicUrl:string; originalFilename:string };
const labels = {logoLightId:'Logo on dark backgrounds', logoDarkId:'Logo on light backgrounds', faviconId:'Browser icon'};
export function BrandFields({form, update}:{form:Record<string,any>;update:(value:Record<string,any>)=>void}) {
  const {data} = useQuery({queryKey:['brand-images'],queryFn:()=>apiFetch<{items:Asset[]}>('/api/admin/media?page=0&size=100')});
  const images = data?.items.filter(x=>x.mimeType.startsWith('image/')) || [];
  const raw = String(form.heroGradient || '');
  const angle = Number(raw.match(/(\d+)deg/)?.[1] || 135);
  const parsed = Array.from(raw.matchAll(/(#[a-f\d]{6})\s+(\d+)%/gi),m=>({color:m[1], position:Number(m[2])}));
  const stops = parsed.length>=2 ? parsed : [{color:'#021124',position:0},{color:'#041F3E',position:55},{color:'#6E1318',position:100}];
  function gradient(direction:number, colors=stops) {
    return 'linear-gradient('+direction+'deg, '+colors.map(s=>s.color+' '+s.position+'%').join(', ')+')';
  }
  return <>
    {Object.entries(labels).map(([key,label])=>{
      const image=images.find(i=>i.id===form[key]);
      return <div className="col-md-4" key={key}><label className="w-100">{label}
        <select className="form-select my-2" value={form[key]||''} onChange={e=>update({...form,[key]:Number(e.target.value)})}>
          {!image && <option value={form[key]||''}>Current image</option>}
          {images.map(i=><option value={i.id} key={i.id}>{i.originalFilename}</option>)}
        </select></label>
        <ImageUpload label={label} onSelect={asset => update({...form,[key]:asset.id})} />
        {image && <MediaImage src={image.publicUrl} alt={label} className={'p-2 rounded '+(key==='logoLightId'?'bg-dark':'bg-light')} style={{height:68,maxWidth:'100%',objectFit:'contain'}} />}
      </div>;
    })}
    <div className="col-12"><h4 className="h6">Banner gradient</h4>
      <div className="rounded p-4 text-white fw-bold mb-3" style={{background:gradient(angle)}}>Cotronics</div>
      <label className="w-100">Direction · {angle}°<input type="range" className="form-range" max="360" value={angle} onChange={e=>update({...form,heroGradient:gradient(Number(e.target.value))})}/></label>
      {stops.map((s,i)=>{
        function change(value:Partial<typeof s>){update({...form,heroGradient:gradient(angle,stops.map((v,k)=>k===i?{...v,...value}:v))});}
        return <div key={i} className="d-flex gap-3 align-items-center my-2">
          <input type="color" className="form-control form-control-color" aria-label={'Color '+(i+1)} value={s.color} onChange={e=>change({color:e.target.value})}/>
          <input type="range" className="form-range" aria-label={'Position '+(i+1)} min={stops[i-1]?.position??0} max={stops[i+1]?.position??100} value={s.position} onChange={e=>change({position:Number(e.target.value)})}/>
          <span>{s.position}%</span>
          {stops.length>2 && <button type="button" className="btn btn-light" aria-label={'Remove color '+(i+1)} onClick={()=>update({...form,heroGradient:gradient(angle,stops.filter((_,k)=>i!==k))})}>×</button>}
        </div>;
      })}
      {stops.length<6 && <button type="button" className="btn btn-light" onClick={()=>update({...form,heroGradient:gradient(angle,[...stops,{color:'#AB1F23',position:100}].map((s,i)=>({...s,position:Math.round(i*100/stops.length)})))})}>Add color</button>}
    </div>
  </>;
}
