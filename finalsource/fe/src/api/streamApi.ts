import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import type { StreamSummary, SessionSummary } from './sessionApi';
export async function startStream(access:SessionAccess,version:number,key:string,signal:AbortSignal){
 const r=await httpClient.post<ApiSuccess<{stream:StreamSummary;session:SessionSummary}>>(`/v1/sessions/${access.sessionId}/live-stream/commands`,{action:'START',expectedVersion:version},{signal,headers:{Authorization:`Bearer ${access.accessToken}`,'Idempotency-Key':key}});return r.data.data;
}
export function randomIntent():string {return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}
