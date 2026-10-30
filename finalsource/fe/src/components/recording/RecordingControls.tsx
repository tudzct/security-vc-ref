import { DesktopRecordingDialog, MobileRecordingDialog } from './RecordingDialog';
import { useEffect, useRef, useState } from 'react';
import type { SessionAccess } from '../../api/sessionAccess';
import { isDefinitiveJoinRejection, readSessionState, sessionError, type SessionState } from '../../api/sessionApi';
import { controlRecording, type RecordingCommand } from '../../api/recordingApi';
import { randomIntent } from '../../api/streamApi';
import { connectMedia, type MediaConnection } from '../../services/broadcastMedia';
import './recording.css';
export function RecordingControls({access,state,onState}:{access?:Readonly<SessionAccess>;state?:SessionState;onState:(value:SessionState)=>void}){
 const [dialog,setDialog]=useState<'START'|'STOP'>();const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const command=useRef<{body:RecordingCommand;key:string}>();const running=useRef(false);const epoch=useRef(0);const abort=useRef<AbortController>();const capture=useRef<MediaStream>();const peer=useRef<MediaConnection>();const activeId=useRef<string>();const trigger=useRef<HTMLButtonElement>(null);
 const stateRef=useRef(state);stateRef.current=state;const onStateRef=useRef(onState);onStateRef.current=onState;
 const closeMedia=()=>{void peer.current?.close();peer.current=undefined;capture.current?.getTracks().forEach(t=>t.stop());capture.current=undefined;activeId.current=undefined;};
 useEffect(()=>{const ticket=++epoch.current;abort.current=new AbortController();command.current=undefined;running.current=false;setBusy(false);setDialog(undefined);setError('');return()=>{epoch.current=ticket+1;abort.current?.abort();closeMedia();};},[access]);
 useEffect(()=>{if(dialog)requestAnimationFrame(()=>document.querySelector<HTMLElement>('.recording-scrim button:not(:disabled)')?.focus());},[dialog]);
 useEffect(()=>{if(activeId.current&&(state?.recording?.recordingId!==activeId.current||!['STARTING','RECORDING'].includes(state.recording.status)||state.session.status!=='LIVE'))closeMedia();},[state]);
 const dismiss=()=>{if(!running.current){setDialog(undefined);trigger.current?.focus();}};
 const submit=async()=>{
  const current=stateRef.current,action=dialog;if(!access||!current||!action||running.current||!abort.current)return;
  running.current=true;setBusy(true);setError('');const ticket=epoch.current;const signal=AbortSignal.any([abort.current.signal,AbortSignal.timeout(15000)]);
  try{
   // Browser permission is requested directly from this explicit confirmation.
   if(action==='START'&&!capture.current){const options:DisplayMediaStreamOptions & {preferCurrentTab:boolean}={video:true,audio:true,preferCurrentTab:true};const stream=await navigator.mediaDevices.getDisplayMedia(options);if(ticket!==epoch.current){stream.getTracks().forEach(t=>t.stop());return;}capture.current=stream;}
   const intent=command.current??{body:action==='START'?{action:'START' as const}:{action:'STOP' as const,expectedVersion:current.recording?.version},key:randomIntent()};command.current=intent;
   if(intent.body.action!==action)throw new Error('Pending intent');
   const result=await controlRecording(access,intent.body,intent.key,signal);if(ticket!==epoch.current)return;
   const fresh=await readSessionState(access,undefined,signal);if(ticket!==epoch.current)return;onStateRef.current(fresh);
   if(action==='START'&&fresh.recording?.recordingId===result.recording.recordingId&&['STARTING','RECORDING'].includes(fresh.recording.status)&&capture.current&&!peer.current){activeId.current=result.recording.recordingId;peer.current=await connectMedia(access,1,true,capture.current,()=>{},abort.current.signal,result.recording.recordingId);if(ticket!==epoch.current){closeMedia();return;}const track=capture.current?.getVideoTracks()[0];track?.addEventListener('ended',()=>{void peer.current?.close();peer.current=undefined;},{once:true});}
   if(action==='STOP')closeMedia();command.current=undefined;setDialog(undefined);trigger.current?.focus();
  }catch(failure:unknown){if(ticket===epoch.current){setError(sessionError(failure));if(isDefinitiveJoinRejection(failure)){command.current=undefined;if(action==='START')closeMedia();}else if(!command.current)closeMedia();}}
  finally{if(ticket===epoch.current){running.current=false;setBusy(false);}}
 };
 if(!state||state.selfParticipant.status!=='JOINED')return null;
 const host=state.selfParticipant.role==='HOST',status=state.recording?.status;const active=status==='STARTING'||status==='RECORDING';
 return <section className="recording-controls" aria-label="Session recording"><span role="status" className={status==='RECORDING'?'recording-active':''}>{status==='RECORDING'?'● Recording':status==='STARTING'?'Starting recording…':status==='FAILED'?'Recording failed':status==='STOPPED'?'Recording stopped':'Recording is off'}</span>
  {host&&state.session.status!=='ENDED'&&<button ref={trigger} type="button" disabled={busy||(!active&&state.session.status!=='LIVE')} onClick={()=>{setDialog(command.current?.body.action??(active?'STOP':'START'));setError('');}}>{active?'Stop Recording':command.current?'Retry recording control':'Record'}</button>}
  {dialog&&<div className="recording-scrim" onKeyDown={e=>{if(e.key==='Escape')dismiss();if(e.key==='Tab'){const controls=e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');const visible=Array.from(controls).filter(button=>button.getClientRects().length);const first=visible[0],last=visible[visible.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}><div role="dialog" aria-modal="true" aria-label={dialog==='START'?'Start recording confirmation':'Stop recording confirmation'} aria-busy={busy}><div className="recording-desktop"><DesktopRecordingDialog action={dialog} busy={busy} onCancel={dismiss} onConfirm={()=>{void submit();}} /></div><div className="recording-mobile"><MobileRecordingDialog action={dialog} busy={busy} onCancel={dismiss} onConfirm={()=>{void submit();}} /></div>{error&&<p className="recording-failure" role="alert">{error}</p>}</div></div>}
 </section>;
}
