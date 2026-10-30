export type ParticipantRole = 'HOST' | 'BROADCASTER' | 'VIEWER' | 'STAGE_PARTICIPANT';
export type PermissionStatus = 'UNKNOWN' | 'GRANTED' | 'DENIED';
export type MediaKind = 'camera' | 'microphone';

export interface PreviewCommand {
  participantKey: string;
  role: ParticipantRole;
  displayName: string | null;
  requestCamera: boolean;
  requestMicrophone: boolean;
}

export interface MediaOutcome {
  permission: PermissionStatus;
  available: boolean;
}

export type PreviewOutcomes = Readonly<Record<MediaKind, MediaOutcome>>;

export interface PreviewState {
  participantKey: string;
  cameraPermission: PermissionStatus;
  microphonePermission: PermissionStatus;
  cameraAvailable: boolean;
  microphoneAvailable: boolean;
  cameraEnabled: boolean;
  microphoneEnabled: boolean;
  isReadyToJoin: boolean;
}

/** Pure local preparation; this service never creates session membership. */
export class PreviewService {
  constructor(private readonly outcomes: PreviewOutcomes) {}

  prepare(command: PreviewCommand): PreviewState {
    const name = command.displayName?.trim() ?? '';
    const mayPublish = command.role !== 'VIEWER';
    const nameLength = [...name].length;
    return {
      participantKey: command.participantKey,
      cameraPermission: this.outcomes.camera.permission,
      microphonePermission: this.outcomes.microphone.permission,
      cameraAvailable: this.outcomes.camera.available,
      microphoneAvailable: this.outcomes.microphone.available,
      cameraEnabled: mayPublish && command.requestCamera && this.outcomes.camera.available && this.outcomes.camera.permission === 'GRANTED',
      microphoneEnabled: mayPublish && command.requestMicrophone && this.outcomes.microphone.available && this.outcomes.microphone.permission === 'GRANTED',
      isReadyToJoin: nameLength > 0 && nameLength <= 50,
    };
  }
}
