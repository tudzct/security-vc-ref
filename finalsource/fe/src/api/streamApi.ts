import { httpClient } from './httpClient';
import type { ApiSuccess } from './types';
import type { SessionAccess } from './sessionAccess';
import type { StreamSummary, SessionSummary } from './sessionApi';
export async function startStream(access:SessionAccess,version:number,key:string,signal:AbortSignal){
 const r=await httpClient.post<ApiSuccess<{stream:StreamSummary;session:SessionSummary}>>(`/v1/sessions/${access.sessionId}/live-stream/commands`,{action:'START',expectedVersion:version},{signal,headers:{Authorization:`Bearer ${access.accessToken}`,'Idempotency-Key':key}});return r.data.data;
}
export function randomIntent():string {return Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');}

export async function stopStream(access: SessionAccess, version: number, key: string, signal: AbortSignal) {
 if (!access.stopSigningKey) throw new Error('Session message-signing capability is unavailable.');
 const timestamp = Date.now().toString();
 const message = new TextEncoder().encode(JSON.stringify(['STOP', access.sessionId, version, key, timestamp]));
 const bytes = new Uint8Array(await crypto.subtle.sign('Ed25519', access.stopSigningKey, message));
 const signature = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
 const response = await httpClient.post<ApiSuccess<{ stream: StreamSummary; session: SessionSummary }>>(`/v1/sessions/${access.sessionId}/live-stream/commands`, { action: 'STOP', expectedVersion: version }, { signal, headers: { Authorization: `Bearer ${access.accessToken}`, 'Idempotency-Key': key, 'X-Message-Signature': signature, 'X-Message-Timestamp': timestamp } });
 return response.data.data;
}
