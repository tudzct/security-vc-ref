import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { snapshots, type SnapshotId } from '../design/snapshots';
import './broadcast.css';
import { captureGeometry } from '../layout/captureGeometry';
import { captureTextBounds } from '../layout/captureTextBounds';
function StreamVideo({ stream, muted }: {stream:MediaStream;muted:boolean}){
 const ref=useRef<HTMLVideoElement>(null);useEffect(()=>{const video=ref.current;if(video){video.srcObject=stream;void video.play().catch(()=>{});}return()=>{if(video)video.srcObject=null;};},[stream]);
 return <video ref={ref} className="broadcast-video" autoPlay playsInline muted={muted} aria-label={muted?'Your broadcast preview':'Live broadcast'} />;
}
interface FrameProps { id:SnapshotId;stream?:MediaStream;muted?:boolean;onStart?:()=>void;onMenu?:()=>void;onEnd?:()=>void;onConfirm?:()=>void;onCancel?:()=>void;reference?:boolean;displayName?:string;confirmation?:boolean;busy?:boolean }
export function SnapshotFrame({id,stream,muted=true,onStart,onMenu,onEnd,onConfirm,onCancel,reference=false,displayName,confirmation=false,busy=false}:FrameProps){
 const ref=useRef<HTMLDivElement>(null);const [target,setTarget]=useState<HTMLElement|null>(null);const node=snapshots[id];const Component=node.Component;
 const textBounds=reference?captureTextBounds[id]:undefined;
 useLayoutEffect(()=>{
  if(!textBounds)return;
  let disposed=false;
  const apply=()=>{
   if(disposed)return;
   const paragraph=ref.current?.querySelector(':scope > p');if(!(paragraph instanceof HTMLElement))return;
   const style=getComputedStyle(paragraph),canvas=document.createElement('canvas'),context=canvas.getContext('2d');if(!context)return;
   context.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
   const text=paragraph.textContent?.trim()??'',ink=context.measureText(text);
   const baseline=(parseFloat(style.lineHeight)-ink.fontBoundingBoxAscent-ink.fontBoundingBoxDescent)/2+ink.fontBoundingBoxAscent;
   const left=Math.round(ink.actualBoundingBoxLeft)+(textBounds.inkOriginDeltaX??0);
   const top=-Math.round(baseline-ink.actualBoundingBoxAscent)+(textBounds.inkOriginDeltaY??0);
   Object.assign(paragraph.style,{position:'absolute',left:`${left}px`,top:`${top}px`,width:`${node.width}px`,height:`${node.height}px`});
  };
  apply();void document.fonts.ready.then(apply);return()=>{disposed=true;};
 },[textBounds,node.width,node.height]);
 useLayoutEffect(()=>{
  if(!reference)return;
  const root=ref.current;if(!root)return;
  const rectangles=captureGeometry[id];if(!rectangles)return;
  const elements=new Map(Array.from(root.querySelectorAll<HTMLElement>('[data-node-id]'),element=>[element.dataset.nodeId,element]));
  for(const rect of rectangles){
   const element=elements.get(rect.id);if(!element)continue;
   // Reference mode is an unscaled native viewport; fixed rects avoid aspect
   // keeper intrinsic sizes from displacing the captured collection hierarchy.
   Object.assign(element.style,{position:'fixed',left:`${rect.x}px`,top:`${rect.y}px`,width:`${rect.width}px`,height:`${rect.height}px`,minWidth:'0',minHeight:'0',maxWidth:'none',maxHeight:'none',margin:'0',transform:'none',flex:'none'});
  }
 },[id,reference]);
 useLayoutEffect(()=>{
  const root=ref.current;if(!root)return;
  for(const element of root.querySelectorAll<HTMLElement>('.border, .border-t, .border-b, .border-l, .border-r')){
   if(element.dataset.captureStroke)continue;
   const style=getComputedStyle(element);const sides=['Top','Right','Bottom','Left'] as const;
   if(!sides.some(side=>style[`border${side}Width`]==='1px'))continue;
   for(const side of sides)element.style.setProperty(`--capture-stroke-${side.toLowerCase()}`,`${style[`border${side}Width`]} ${style[`border${side}Style`]} ${style[`border${side}Color`]}`);
   if(style.position==='static')element.style.position='relative';
   element.dataset.captureStroke='inset';element.style.borderWidth='0';
  }
 },[id]);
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
 return <div className="broadcast-frame" ref={ref} data-frame-id={id} data-reference={reference} data-desktop={node.width>=768} data-reference-surface={node.name.startsWith('Outline/')?'icon':'canvas'} style={{width:textBounds?.width??node.width,height:textBounds?.height??node.height,...(reference&&node.name==='Note'?{marginLeft:10,marginTop:6,overflow:'visible' as const}:{})}} onClick={e=>activate(e.target)} onKeyDown={e=>{
  if(confirmation&&e.key==='Escape'){e.preventDefault();onCancel?.();return;}
  if(confirmation&&e.key==='Tab'){const elements=Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="dialog"] [data-action][aria-disabled="false"]')??[]);const at=elements.indexOf(document.activeElement as HTMLElement);if(elements.length){e.preventDefault();elements[(at+(e.shiftKey?-1:1)+elements.length)%elements.length]?.focus();}else e.preventDefault();return;}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();activate(e.target);}
 }}><Component />{target&&stream&&createPortal(<StreamVideo stream={stream} muted={muted}/>,target)}</div>;
}
