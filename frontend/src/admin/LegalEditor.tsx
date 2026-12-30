import React, {useRef, useState} from 'react';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import {apiFetch} from '../api/client';

type Doc = {id:number;title:string;contentHtml:string;copyrightText?:string};
export function LegalEditor() {
  const client=useQueryClient();
  const {data=[],isError}=useQuery({queryKey:['legal'],queryFn:()=>apiFetch<Doc[]>('/api/admin/settings/legal')});
  const [index,select]=useState(0);
  const [notice,notify]=useState('');
  const [busy,setBusy]=useState(false);
  const editor=useRef<HTMLDivElement>(null);
  const doc=data[index];
  const format=(cmd:string,arg?:string)=>{editor.current?.focus();document.execCommand(cmd,false,arg);};
  const markup=React.useMemo(()=>({__html:doc?.contentHtml||''}),[doc]);
  return <section className="card border-0 shadow-sm p-4"><h3 className="h5">Legal documents</h3>
    {isError && <p role="alert">Could not load documents.</p>}
    {doc && <form key={doc.id} onSubmit={async e=>{
      e.preventDefault();
      if(!editor.current?.innerText.trim()){notify('Enter the document text first.');return;}
      if(!window.confirm('Publish the changes to '+doc.title+'?'))return;
      setBusy(true);
      try {
        await apiFetch('/api/admin/settings/legal/'+doc.id,{method:'PUT',body:JSON.stringify({...doc,...Object.fromEntries(new FormData(e.currentTarget)),contentHtml:editor.current.innerHTML})});
        await client.invalidateQueries({queryKey:['legal']});
        client.invalidateQueries({queryKey:['site-bundle']});notify('Document published.');
      } catch(err:any){notify(err.message||'Could not publish. Please retry.');} finally{setBusy(false);}
    }}>
      <select className="form-select mb-3" disabled={busy} aria-label="Choose document" value={index} onChange={e=>{select(Number(e.target.value));notify('');}}>
        {data.map((d,i)=><option key={d.id} value={i}>{d.title}</option>)}</select>
      <label className="w-100">Title<input className="form-control" required name="title" defaultValue={doc.title}/></label>
      <div className="d-flex flex-wrap gap-1 my-2">{[['Bold','bold'],['Italic','italic'],['Heading','formatBlock','h3'],['Paragraph','formatBlock','p'],['Bullets','insertUnorderedList'],['Numbering','insertOrderedList'],['Undo','undo']].map(([name,cmd,arg])=>
        <button key={cmd+name} type="button" className="btn btn-sm btn-light" onMouseDown={e=>e.preventDefault()} onClick={()=>format(cmd,arg)}>{name}</button>)}</div>
      <div ref={editor} role="textbox" aria-label="Document text" aria-multiline="true" className="form-control overflow-auto" style={{minHeight:200,maxHeight:460}}
        contentEditable suppressContentEditableWarning onFocus={()=>document.execCommand('defaultParagraphSeparator',false,'p')}
        onDrop={e=>e.preventDefault()} onPaste={e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));}}
        dangerouslySetInnerHTML={markup} />
      <label className="w-100 my-2">Copyright<input className="form-control" name="copyrightText" defaultValue={doc.copyrightText||''}/></label>
      <button disabled={busy} className="btn btn-primary">Publish document</button>
    </form>}
    <span role="status">{notice}</span></section>;
}
