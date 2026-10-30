import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { snapshots, type SnapshotId } from '../design/snapshots';
import './broadcast.css';
function StreamVideo({ stream, muted }: {stream:MediaStream;muted:boolean}){
 const ref=useRef<HTMLVideoElement>(null);useEffect(()=>{const video=ref.current;if(video){video.srcObject=stream;void video.play().catch(()=>{});}return()=>{if(video)video.srcObject=null;};},[stream]);
 return <video ref={ref} className="broadcast-video" autoPlay playsInline muted={muted} aria-label={muted?'Your broadcast preview':'Live broadcast'} />;
}
interface FrameProps { id:SnapshotId;stream?:MediaStream;muted?:boolean;onStart?:()=>void;onMenu?:()=>void;onEnd?:()=>void;onConfirm?:()=>void;onCancel?:()=>void;reference?:boolean;displayName?:string;confirmation?:boolean;busy?:boolean }
export function SnapshotFrame({id,stream,muted=true,onStart,onMenu,onEnd,onConfirm,onCancel,reference=false,displayName,confirmation=false,busy=false}:FrameProps){
 const ref=useRef<HTMLDivElement>(null);const [target,setTarget]=useState<HTMLElement|null>(null);const node=snapshots[id];const Component=node.Component;
 useEffect(()=>{
  const root=ref.current;if(!root)return;setTarget(root.querySelector<HTMLElement>('[data-name="Image"]'));
  if(!reference && displayName) for(const el of root.querySelectorAll('p')) { if(el.textContent?.trim()==='Karen A')el.textContent=displayName; if(el.textContent?.trim()==='KA')el.textContent=displayName.trim().split(/\s+/).map(p=>p[0]??'').join('').slice(0,2); }
  const dialog=confirmation?root.querySelector<HTMLElement>('[data-name="Dialog - Stop Recording"], [data-name="Action Panel"]'):null;
  if(dialog){dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','End stream confirmation');dialog.setAttribute('aria-busy',String(busy));}
  const handlers:Record<string,(()=>void)|undefined>={start:onStart,menu:onMenu,end:onEnd,confirm:onConfirm,cancel:onCancel};
  for(const el of root.querySelectorAll<HTMLElement>('[data-name="Button"], [data-name="Icon Button"], [data-name*="Overflow, More"], [data-name="Outline/Cross"]')){
   const text=el.textContent?.trim();const inDialog=!!dialog?.contains(el);
   const action=text==='Go Live'?'start':text==='Cancel'||(inDialog&&el.dataset.name==='Outline/Cross')?'cancel':text==='End'||text==='End Stream'?(inDialog?'confirm':'end'):el.dataset.name?.includes('Overflow, More')?'menu':'none';
   const enabled=!reference&&!!handlers[action]&&(!confirmation||inDialog);
   el.setAttribute('role','button');el.setAttribute('aria-label',({start:'Go Live',menu:'Session menu',end:'End stream',confirm:'Confirm end stream',cancel:'Cancel end stream'} as Record<string,string>)[action]??text??'Unavailable action');el.tabIndex=enabled?0:-1;el.setAttribute('aria-disabled',String(!enabled));el.dataset.action=action;
  }
  if(dialog&&!busy)dialog.querySelector<HTMLElement>('[data-action="cancel"], [data-action="confirm"]')?.focus();
 },[id,onStart,onMenu,onEnd,onConfirm,onCancel,reference,displayName,confirmation,busy]);
 const activate=(element:EventTarget|null)=>{if(!(element instanceof Element))return;const button=element.closest<HTMLElement>('[data-action]');if(button?.getAttribute('aria-disabled')==='true')return;const handlers:Record<string,(()=>void)|undefined>={start:onStart,menu:onMenu,end:onEnd,confirm:onConfirm,cancel:onCancel};if(button?.dataset.action)handlers[button.dataset.action]?.();};
 return <div className="broadcast-frame" ref={ref} data-frame-id={id} style={{width:node.width,height:node.height}} onClick={e=>activate(e.target)} onKeyDown={e=>{
  if(confirmation&&e.key==='Escape'){e.preventDefault();onCancel?.();return;}
  if(confirmation&&e.key==='Tab'){const elements=Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="dialog"] [data-action][aria-disabled="false"]')??[]);const at=elements.indexOf(document.activeElement as HTMLElement);if(elements.length){e.preventDefault();elements[(at+(e.shiftKey?-1:1)+elements.length)%elements.length]?.focus();}else e.preventDefault();return;}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(e.target);}
 }}><Component />{target&&stream&&createPortal(<StreamVideo stream={stream} muted={muted}/>,target)}</div>;
}
