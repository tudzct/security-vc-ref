import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { snapshots, type SnapshotId } from '../design/snapshots';
import './broadcast.css';
function StreamVideo({ stream, muted }: {stream:MediaStream;muted:boolean}){
 const ref=useRef<HTMLVideoElement>(null);useEffect(()=>{const video=ref.current;if(video){video.srcObject=stream;void video.play().catch(()=>{});}return()=>{if(video)video.srcObject=null;};},[stream]);
 return <video ref={ref} className="broadcast-video" autoPlay playsInline muted={muted} aria-label={muted?'Your broadcast preview':'Live broadcast'} />;
}
export function SnapshotFrame({id,stream,muted=true,onStart,onMenu,reference=false,displayName}:{id:SnapshotId;stream?:MediaStream;muted?:boolean;onStart?:()=>void;onMenu?:()=>void;reference?:boolean;displayName?:string}){
 const ref=useRef<HTMLDivElement>(null);const [target,setTarget]=useState<HTMLElement|null>(null);const node=snapshots[id];const Component=node.Component;
 useEffect(()=>{
  const root=ref.current;if(!root)return;setTarget(root.querySelector<HTMLElement>('[data-name="Image"]'));
  if(!reference && displayName) for(const el of root.querySelectorAll('p')) { if(el.textContent?.trim()==='Karen A')el.textContent=displayName; if(el.textContent?.trim()==='KA')el.textContent=displayName.trim().split(/\s+/).map(p=>p[0]??'').join('').slice(0,2); }
  for(const el of root.querySelectorAll<HTMLElement>('[data-name="Button"], [data-name="Icon Button"], [data-name*="Overflow, More"]')){
   const start=el.textContent?.trim()==='Go Live';const menu=el.dataset.name?.includes('Overflow, More');
   el.setAttribute('role','button');el.setAttribute('aria-label',start?'Go Live':menu?'Session menu':el.textContent?.trim()||'Unavailable action');el.tabIndex=!reference&&((start&&onStart)||(menu&&onMenu))?0:-1;el.setAttribute('aria-disabled',String(reference||(!start&&!menu)||(start&&!onStart)||(menu&&!onMenu)));
   el.dataset.action=start?'start':menu?'menu':'none';
  }
 },[id,onStart,onMenu,reference,displayName]);
 const activate=(element:EventTarget|null)=>{if(!(element instanceof Element))return;const button=element.closest<HTMLElement>('[data-action]');if(button?.getAttribute('aria-disabled')==='true')return;if(button?.dataset.action==='start')onStart?.();if(button?.dataset.action==='menu')onMenu?.();};
 return <div className="broadcast-frame" ref={ref} data-frame-id={id} style={{width:node.width,height:node.height}} onClick={e=>activate(e.target)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(e.target);}}}><Component />{target&&stream&&createPortal(<StreamVideo stream={stream} muted={muted}/>,target)}</div>;
}
