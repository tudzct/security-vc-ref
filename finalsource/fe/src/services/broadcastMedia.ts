import type { SessionAccess } from '../api/sessionAccess';
export interface MediaConnection { peer:RTCPeerConnection; close:()=>Promise<void> }
export async function connectMedia(access:SessionAccess,version:number,publish:boolean,tracks:MediaStream|undefined,onTrack:(stream:MediaStream)=>void,signal:AbortSignal,recordingId?:string):Promise<MediaConnection>{
 const base=recordingId?`/media/sessions/${access.sessionId}/recordings/${recordingId}/`:`/media/sessions/${access.sessionId}/starts/${version}/`;
 const path=base+(publish?'whip':'whep');const peer=new RTCPeerConnection({iceServers:[]});let resource:URL|undefined;let closed=false;
 const close=async()=>{if(closed)return;closed=true;peer.close();if(resource)try{await fetch(resource,{method:'DELETE',headers:{Authorization:`Bearer ${access.accessToken}`},signal:AbortSignal.timeout(3000)});}catch{/* Session cleanup is best effort after local peer close. */}};
 const abort=()=>{void close();};signal.addEventListener('abort',abort,{once:true});
 try{
  if(publish){if(!tracks||!tracks.getTracks().length)throw new Error('Media unavailable');for(const track of tracks.getTracks())peer.addTrack(track,tracks);}else{peer.addTransceiver('video',{direction:'recvonly'});peer.addTransceiver('audio',{direction:'recvonly'});}
  const remote=new MediaStream();peer.ontrack=e=>{remote.addTrack(e.track);onTrack(remote);};
  await peer.setLocalDescription(await peer.createOffer());
  if(peer.iceGatheringState!=='complete')await new Promise<void>((resolve,reject)=>{const t=setTimeout(()=>{cleanup();reject(new Error('Media timeout'));},5000);const check=()=>{if(peer.iceGatheringState==='complete'){cleanup();resolve();}};const stop=()=>{cleanup();reject(new Error('Media cancelled'));};const cleanup=()=>{clearTimeout(t);peer.removeEventListener('icegatheringstatechange',check);signal.removeEventListener('abort',stop);};peer.addEventListener('icegatheringstatechange',check);signal.addEventListener('abort',stop,{once:true});if(signal.aborted)stop();});
  const response=await fetch(path,{method:'POST',headers:{Authorization:`Bearer ${access.accessToken}`,'Content-Type':'application/sdp'},body:peer.localDescription?.sdp,signal:AbortSignal.any([signal,AbortSignal.timeout(10000)])});
  const location=response.headers.get('Location');if(!response.ok||!location)throw new Error('Media unavailable');const target=new URL(location,new URL(path,window.location.origin));const prefix=base;
  if(target.origin!==window.location.origin||!target.pathname.startsWith(prefix)||target.search||target.hash)throw new Error('Media resource rejected');resource=target;
  const sdp=await response.text();if(sdp.length>262144)throw new Error('Media response size');await peer.setRemoteDescription({type:'answer',sdp});if(signal.aborted)throw new Error('Media cancelled');
  return{peer,close:async()=>{signal.removeEventListener('abort',abort);await close();}};
 }catch(e){signal.removeEventListener('abort',abort);await close();throw e;}
}

let reservedPreview: MediaStream | undefined;
export function reserveBroadcastPreview(stream: MediaStream | undefined): void { reservedPreview?.getTracks().forEach(track=>track.stop()); reservedPreview=stream?.clone(); }
export function takeBroadcastPreview(): MediaStream | undefined { const stream=reservedPreview; reservedPreview=undefined; return stream; }
