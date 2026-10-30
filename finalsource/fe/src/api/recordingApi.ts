import type { SessionAccess } from './sessionAccess';
import type { ApiSuccess } from './types';
import { httpClient } from './httpClient';
export interface Recording {recordingId:string;sessionId:string;startedByParticipantId:string;status:'IDLE'|'STARTING'|'RECORDING'|'STOPPED'|'FAILED';version:number;createdAt:string;startedAt:string|null;stoppedAt:string|null}
export interface RecordingCommand {action:'START'|'STOP';expectedVersion?:number|null}
export async function controlRecording(access:SessionAccess,body:RecordingCommand,key:string,signal:AbortSignal):Promise<{recording:Recording;sessionVersion:number}>{
 const response=await httpClient.post<ApiSuccess<{recording:Recording;sessionVersion:number}>>(`/v1/sessions/${encodeURIComponent(access.sessionId)}/recording/commands`,body,{signal,headers:{Authorization:`Bearer ${access.accessToken}`,'Content-Type':'application/json','Idempotency-Key':key}});return response.data.data;
}
