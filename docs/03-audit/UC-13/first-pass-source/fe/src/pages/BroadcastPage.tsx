import { useBackground } from '../hooks/useBackground';
import { BackgroundChoices } from '../components/backgrounds/BackgroundChoices';
import { DeviceSettings } from '../components/devices/DeviceSettings';
import { prepareDeviceSelection } from '../services/deviceMedia';
import { SessionPanels } from '../components/chat/SessionPanels';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getSessionAccess, subscribeSessionAccess } from '../api/sessionAccess';
import { readSessionState, sessionError, type SessionState, isDefinitiveJoinRejection } from '../api/sessionApi';
import { randomIntent, startStream, stopStream } from '../api/streamApi';
import { connectMedia, takeBroadcastPreview, type MediaConnection } from '../services/broadcastMedia';
import { SnapshotFrame } from '../components/broadcast/SnapshotFrame';
import { HostStageRequests } from '../components/stage/StageRequestPanel';
import type { StageResult } from '../api/stageApi';
import { snapshots, type SnapshotId } from '../components/design/snapshots';
export function BroadcastPage(){
 const access=useSyncExternalStore(subscribeSessionAccess,getSessionAccess);const [state,setState]=useState<SessionState>();const [error,setError]=useState('');const [pending,setPending]=useState(false);const [menu,setMenu]=useState(false);const [local,setLocal]=useState<MediaStream>();const [remote,setRemote]=useState<MediaStream>();
 const [confirming,setConfirming]=useState(false);const [stopping,setStopping]=useState(false);const stopIntent=useRef<{key:string;version:number}>();const stopActive=useRef(false);
 const epoch=useRef(0);const intent=useRef<{key:string;version:number}>();const media=useRef<MediaConnection>();const tracks=useRef<MediaStream>();const active=useRef(false);const publishing=useRef(false);const started=useRef(false);const controller=useRef<AbortController>();
 const [backgroundOpen,setBackgroundOpen]=useState(false);const background=useBackground(local,access,state?.selfParticipant.participantId,state?.media,media.current?.peer);
 const [viewport,setViewport]=useState({width:window.innerWidth,height:window.innerHeight});
 const selected=new URLSearchParams(window.location.search).get('frame');const reference=selected!==null&&Object.prototype.hasOwnProperty.call(snapshots,selected);const referenceId=reference?selected as SnapshotId:undefined;
 useEffect(()=>{const resize=()=>setViewport({width:window.innerWidth,height:window.innerHeight});window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);},[]);
 useEffect(()=>{
  epoch.current++;const ticket=epoch.current;const abort=new AbortController();controller.current=abort;active.current=false;publishing.current=false;started.current=false;intent.current=undefined;stopIntent.current=undefined;stopActive.current=false;setConfirming(false);setStopping(false);setState(undefined);setError('');setPending(false);const retained=takeBroadcastPreview();tracks.current=retained;setLocal(retained);setRemote(undefined);let timer:ReturnType<typeof setTimeout>;let cursor:string|undefined;
  const update=async()=>{if(!access||reference)return;try{const next=await readSessionState(access,cursor,abort.signal);if(ticket!==epoch.current)return;cursor=next.nextReactionCursor;setState(current=>current&&current.session.version>next.session.version?current:next);if(next.stream?.status==='ENDED'){started.current=false;publishing.current=false;setConfirming(false);void media.current?.close();media.current=undefined;for(const track of tracks.current?.getTracks()??[])track.stop();tracks.current=undefined;setLocal(undefined);setRemote(undefined);}if(started.current&&next.stream?.status==='READY'){setError('The request could not be completed.');started.current=false;intent.current=undefined;publishing.current=false;void media.current?.close();media.current=undefined;}}catch(e:unknown){if(!abort.signal.aborted){setError(sessionError(e));if(isDefinitiveJoinRejection(e))setState(undefined);}}if(!abort.signal.aborted)timer=setTimeout(()=>{void update();},1000);};void update();
  return()=>{epoch.current=ticket+1;abort.abort();clearTimeout(timer);void media.current?.close();media.current=undefined;for(const t of tracks.current?.getTracks()??[])t.stop();tracks.current=undefined;};
 },[access,reference]);
 const submit=useCallback(async()=>{
  if(!background.ready||!access||!state?.stream||state.selfParticipant.role!=='HOST'||active.current||!controller.current)return;
  active.current=true;setPending(true);setError('');const abort=controller.current;const ticket=epoch.current;const command=intent.current??{key:randomIntent(),version:state.stream.version};intent.current=command;
  try{
   const response=await startStream(access,command.version,command.key,abort.signal);if(ticket!==epoch.current)return;started.current=true;setState(current=>current&&current.session.version<=response.session.version?{...current,...response}:current);
   if(!publishing.current){publishing.current=true;let stream=tracks.current;
    if(!stream){
     if(state.selfParticipant.cameraEnabled||state.selfParticipant.microphoneEnabled)stream=await navigator.mediaDevices.getUserMedia({video:state.selfParticipant.cameraEnabled,audio:state.selfParticipant.microphoneEnabled});
     else{const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Media unavailable');const draw=()=>{ctx.fillStyle='#11131a';ctx.fillRect(0,0,640,360);ctx.fillStyle='#eff0fa';ctx.font='24px sans-serif';ctx.fillText('Camera off',250,185);};draw();stream=canvas.captureStream(5);const sourceTrack=stream.getVideoTracks()[0];if(!sourceTrack)throw new Error('Media unavailable');const redraw=setInterval(()=>{if(sourceTrack.readyState==='ended'){clearInterval(redraw);return;}draw();},200);}
     if(ticket!==epoch.current){stream.getTracks().forEach(t=>t.stop());return;}tracks.current=stream;setLocal(stream);
    }
    media.current=await connectMedia(access,response.stream.version,true,background.stream??stream,()=>{},abort.signal);
   }
  }catch(e:unknown){if(ticket===epoch.current&&!abort.signal.aborted){setError(sessionError(e));if(isDefinitiveJoinRejection(e))intent.current=undefined;publishing.current=false;}}
  finally{if(ticket===epoch.current){active.current=false;setPending(false);}}
 },[access,state,background.ready,background.stream]);
 useEffect(()=>{
  if(!access||reference||state?.stream?.status!=='LIVE'||state.selfParticipant.role==='HOST'||!controller.current||media.current)return;
  const abort=controller.current;let disposed=false;void connectMedia(access,state.stream.version-1,false,undefined,stream=>{if(!disposed)setRemote(stream);},abort.signal).then(connection=>{if(disposed)void connection.close();else media.current=connection;}).catch(()=>{if(!disposed&&!abort.signal.aborted)setError('The request could not be completed.');});return()=>{disposed=true;};
 },[access,reference,state?.stream?.status,state?.stream?.version,state?.selfParticipant.role]);
 const openStop=useCallback(()=>{if(!pending&&!stopping&&state?.selfParticipant.role==='HOST'&&['LIVE','STARTING'].includes(state.stream?.status??'')){setConfirming(true);setError('');}},[pending,stopping,state]);
 const cancelStop=useCallback(()=>{if(!stopActive.current){setConfirming(false);requestAnimationFrame(()=>document.querySelector<HTMLElement>('[data-action="end"]')?.focus());}},[]);
 const confirmStop=useCallback(async()=>{
  if(!access||!state?.stream||state.selfParticipant.role!=='HOST'||stopActive.current||!controller.current)return;
  const abort=controller.current,ticket=epoch.current;const command=stopIntent.current??{key:randomIntent(),version:state.stream.version};stopIntent.current=command;stopActive.current=true;setStopping(true);setError('');
  try{
   const result=await stopStream(access,command.version,command.key,abort.signal);if(ticket!==epoch.current)return;
   setState(current=>current&&current.session.version<=result.session.version?{...current,...result}:current);setConfirming(false);started.current=false;publishing.current=false;
   await media.current?.close();media.current=undefined;for(const track of tracks.current?.getTracks()??[])track.stop();tracks.current=undefined;setLocal(undefined);setRemote(undefined);stopIntent.current=undefined;
  }catch(e:unknown){if(ticket===epoch.current&&!abort.signal.aborted){setError(sessionError(e));if(isDefinitiveJoinRejection(e))stopIntent.current=undefined;setConfirming(false);try{const fresh=await readSessionState(access,undefined,abort.signal);if(ticket===epoch.current)setState(current=>current&&current.session.version>fresh.session.version?current:fresh);}catch{/* Retain the current view and same intent when response is uncertain. */}}}
  finally{if(ticket===epoch.current){stopActive.current=false;setStopping(false);}}
 },[access,state]);
 const applyStageDecision=useCallback((result:StageResult)=>setState(current=>!current||current.session.sessionId!==result.request.sessionId||current.session.version>result.sessionVersion?current:{...current,session:{...current.session,version:result.sessionVersion},stageRequests:[...current.stageRequests.filter(request=>request.requestId!==result.request.requestId),result.request]}),[]);
 const toggleMenu=useCallback(()=>setMenu(v=>!v),[]);
 const mobile=viewport.width<768;const id:SnapshotId=referenceId??(state?.stream?.status==='ENDED'?(mobile?'6012:91109':'6007:87130'):confirming?(mobile?'6012:91129':'6007:87446'):menu?'6007:51317':pending||state?.stream?.status==='STARTING'?'6007:51391':state?.stream?.status==='LIVE'?'6007:51102':mobile?'6012:90524':'6007:51341');const spec=snapshots[id];const scale=reference?1:Math.min(viewport.width/spec.width,viewport.height/spec.height);
 return <main className="broadcast-root" aria-label="Live broadcast" data-stream-state={state?.stream?.status??'unavailable'}><div style={{width:spec.width*scale,height:spec.height*scale,margin:'0 auto'}}><div style={{transform:`scale(${scale})`,transformOrigin:'top left'}}><SnapshotFrame id={id} reference={reference} displayName={state?.selfParticipant.displayName} stream={state?.selfParticipant.role==='HOST'?background.stream:remote} muted={state?.selfParticipant.role==='HOST'} onStart={!reference&&!pending&&state?.selfParticipant.role==='HOST'&&state.stream?.status==='READY'?()=>{void submit();}:undefined} onMenu={!reference&&!confirming?toggleMenu:undefined} onEnd={!reference&&!confirming&&!pending&&!stopping&&state?.selfParticipant.role==='HOST'&&['LIVE','STARTING'].includes(state.stream?.status??'')?openStop:undefined} onConfirm={!reference&&confirming&&!stopping?()=>{void confirmStop();}:undefined} onCancel={!reference&&confirming&&!stopping?cancelStop:undefined} confirmation={!reference&&confirming} busy={stopping}/></div></div>{!reference&&menu&&<div className="broadcast-tools"><button onClick={()=>setMenu(false)}>Close menu</button></div>}{!reference&&!access&&<p className="broadcast-error" role="alert">Session access is unavailable. Open your local session invitation.</p>}{!reference&&stopping&&<p className="broadcast-status" role="status">Ending stream…</p>}{!reference&&error&&<p className="broadcast-error" role="alert">{error}</p>}{!reference&&mobile&&!confirming&&state?.selfParticipant.role==='HOST'&&['LIVE','STARTING'].includes(state.stream?.status??'')&&<div className="broadcast-tools"><button disabled={pending||stopping} onClick={openStop}>End Stream</button></div>}{!reference&&mobile&&state?.selfParticipant.role==='HOST'&&state.stream?.status==='READY'&&<div className="broadcast-tools"><button disabled={pending} onClick={()=>{void submit();}}>Go Live</button><button onClick={toggleMenu}>Session menu</button></div>}{!reference&&state?.selfParticipant.role==='HOST'&&<HostStageRequests key={access?.sessionId} access={access} state={state} onResult={applyStageDecision} />}{!reference&&<SessionPanels sessionState={state} reactions={state?.reactions} access={access} selfId={state?.selfParticipant.participantId} />}{!reference&&state?.selfParticipant&&<button className="background-trigger" type="button" onClick={()=>setBackgroundOpen(true)}>Virtual backgrounds</button>}{!reference&&state?.selfParticipant&&backgroundOpen&&<BackgroundChoices background={background} close={()=>setBackgroundOpen(false)}/>}
{!reference&&state?.selfParticipant&&<DeviceSettings access={access} participantId={state.selfParticipant.participantId} media={state.media} enabled={{camera:state.selfParticipant.cameraEnabled,microphone:state.selfParticipant.microphoneEnabled}} prepare={(selection,signal)=>prepareDeviceSelection(selection,{stream:tracks.current,selection:state.media,peer:media.current?.peer,enabled:{camera:state.selfParticipant.cameraEnabled,microphone:state.selfParticipant.microphoneEnabled},commit:(stream)=>{tracks.current=stream;setLocal(stream);}},signal)} />}</main>;
}
