import { EntitySchema } from 'typeorm';
import type { DbRow } from './session-data';

export const Users = new EntitySchema<DbRow>({
  "name": "Users",
  "tableName": "users",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "displayName": {
      "name": "display_name",
      "nullable": false,
      "primary": false,
      "type": "varchar",
      "length": 50
    },
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const Principals = new EntitySchema<DbRow>({
  "name": "Principals",
  "tableName": "principals",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "userId": {
      "name": "user_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36,
      "select": false
    },
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const VirtualBackgrounds = new EntitySchema<DbRow>({
  "name": "VirtualBackgrounds",
  "tableName": "virtual_backgrounds",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "name": {
      "name": "name",
      "nullable": false,
      "primary": false,
      "type": "varchar",
      "length": 160
    },
    "assetReference": {
      "name": "asset_reference",
      "nullable": false,
      "primary": false,
      "type": "varchar",
      "length": 255
    },
    "active": {
      "name": "active",
      "nullable": false,
      "primary": false,
      "type": "boolean",
      "default": true
    },
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const Sessions = new EntitySchema<DbRow>({
  "name": "Sessions",
  "tableName": "sessions",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "kind": {
      "name": "kind",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "LIVE_STREAM",
        "VIDEO_CONFERENCE"
      ]
    },
    "status": {
      "name": "status",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "LOBBY",
        "LIVE",
        "ENDED"
      ],
      "default": "LOBBY"
    },
    "designatedHostPrincipalId": {
      "name": "designated_host_principal_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "hostParticipantId": {
      "name": "host_participant_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "spotlightedParticipantId": {
      "name": "spotlighted_participant_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "version": {
      "name": "version",
      "nullable": false,
      "primary": false,
      "type": "int"
    },
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "endedAt": {
      "name": "ended_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const Participants = new EntitySchema<DbRow>({
  "name": "Participants",
  "tableName": "participants",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "userId": {
      "name": "user_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36,
      "select": false
    },
    "principalId": {
      "name": "principal_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36,
      "select": false
    },
    "microphoneEnabled": {
      "name": "microphone_enabled",
      "nullable": false,
      "primary": false,
      "type": "boolean",
      "default": false
    },
    "cameraEnabled": {
      "name": "camera_enabled",
      "nullable": false,
      "primary": false,
      "type": "boolean",
      "default": false
    },
    "displayName": {
      "name": "display_name",
      "nullable": false,
      "primary": false,
      "type": "varchar",
      "length": 50
    },
    "role": {
      "name": "role",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "HOST",
        "BROADCASTER",
        "VIEWER",
        "STAGE_PARTICIPANT"
      ]
    },
    "status": {
      "name": "status",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "JOINED",
        "LEFT"
      ]
    },
    "joinedAt": {
      "name": "joined_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "leftAt": {
      "name": "left_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "version": {
      "name": "version",
      "nullable": false,
      "primary": false,
      "type": "int"
    },
    "joinedPrincipalId": {
      "name": "joined_principal_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36,
      "asExpression": "CASE WHEN status = 'JOINED' THEN principal_id ELSE NULL END",
      "generatedType": "STORED",
      "insert": false,
      "update": false
    },
    "joinedHostSessionId": {
      "name": "joined_host_session_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36,
      "asExpression": "CASE WHEN status = 'JOINED' AND role = 'HOST' THEN session_id ELSE NULL END",
      "generatedType": "STORED",
      "insert": false,
      "update": false
    }
  }
});

export const LiveStreams = new EntitySchema<DbRow>({
  "name": "LiveStreams",
  "tableName": "live_streams",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "status": {
      "name": "status",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "READY",
        "STARTING",
        "LIVE",
        "ENDED"
      ]
    },
    "version": {
      "name": "version",
      "nullable": false,
      "primary": false,
      "type": "int"
    },
    "startedAt": {
      "name": "started_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "endedAt": {
      "name": "ended_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const StageRequests = new EntitySchema<DbRow>({
  "name": "StageRequests",
  "tableName": "stage_requests",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "participantId": {
      "name": "participant_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "status": {
      "name": "status",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "PENDING",
        "ACCEPTED",
        "REJECTED",
        "CANCELLED"
      ]
    },
    "decidedByParticipantId": {
      "name": "decided_by_participant_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "decidedAt": {
      "name": "decided_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "version": {
      "name": "version",
      "nullable": false,
      "primary": false,
      "type": "int"
    }
  }
});

export const ReactionEvents = new EntitySchema<DbRow>({
  "name": "ReactionEvents",
  "tableName": "reaction_events",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "participantId": {
      "name": "participant_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "reaction": {
      "name": "reaction",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "LIKE",
        "CLAP",
        "HEART",
        "CELEBRATE",
        "HAND",
        "SURPRISE"
      ]
    },
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "sequence": {
      "name": "sequence",
      "nullable": false,
      "primary": false,
      "type": "bigint"
    }
  }
});

export const ContentShares = new EntitySchema<DbRow>({
  "name": "ContentShares",
  "tableName": "content_shares",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "ownerParticipantId": {
      "name": "owner_participant_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "kind": {
      "name": "kind",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "SCREEN",
        "PDF"
      ]
    },
    "status": {
      "name": "status",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "ACTIVE",
        "STOPPED"
      ]
    },
    "sourceReference": {
      "name": "source_reference",
      "nullable": false,
      "primary": false,
      "type": "text"
    },
    "version": {
      "name": "version",
      "nullable": false,
      "primary": false,
      "type": "int"
    },
    "startedAt": {
      "name": "started_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "stoppedAt": {
      "name": "stopped_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const MediaPreferences = new EntitySchema<DbRow>({
  "name": "MediaPreferences",
  "tableName": "media_preferences",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "participantId": {
      "name": "participant_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "microphoneDeviceId": {
      "name": "microphone_device_id",
      "nullable": true,
      "primary": false,
      "type": "text"
    },
    "cameraDeviceId": {
      "name": "camera_device_id",
      "nullable": true,
      "primary": false,
      "type": "text"
    },
    "speakerDeviceId": {
      "name": "speaker_device_id",
      "nullable": true,
      "primary": false,
      "type": "text"
    },
    "virtualBackgroundId": {
      "name": "virtual_background_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "updatedAt": {
      "name": "updated_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const ViewPreferences = new EntitySchema<DbRow>({
  "name": "ViewPreferences",
  "tableName": "view_preferences",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "participantId": {
      "name": "participant_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "layout": {
      "name": "layout",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "EQUAL_PROMINENCE",
        "SIDEBAR",
        "PRESENTER"
      ],
      "default": "EQUAL_PROMINENCE"
    },
    "focusedParticipantId": {
      "name": "focused_participant_id",
      "nullable": true,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "sidePanel": {
      "name": "side_panel",
      "nullable": true,
      "primary": false,
      "type": "enum",
      "enum": [
        "CHAT",
        "PARTICIPANTS",
        "SETTINGS"
      ]
    },
    "pictureInPicture": {
      "name": "picture_in_picture",
      "nullable": false,
      "primary": false,
      "type": "boolean",
      "default": false
    },
    "updatedAt": {
      "name": "updated_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const Recordings = new EntitySchema<DbRow>({
  "name": "Recordings",
  "tableName": "recordings",
  "columns": {
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "startedByParticipantId": {
      "name": "started_by_participant_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36
    },
    "status": {
      "name": "status",
      "nullable": false,
      "primary": false,
      "type": "enum",
      "enum": [
        "IDLE",
        "STARTING",
        "RECORDING",
        "STOPPED",
        "FAILED"
      ]
    },
    "providerReference": {
      "name": "provider_reference",
      "nullable": true,
      "primary": false,
      "type": "varchar",
      "length": 255,
      "select": false
    },
    "version": {
      "name": "version",
      "nullable": false,
      "primary": false,
      "type": "int"
    },
    "startedAt": {
      "name": "started_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    },
    "stoppedAt": {
      "name": "stopped_at",
      "nullable": true,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const MutationResponses = new EntitySchema<DbRow>({
  "name": "MutationResponses",
  "tableName": "mutation_responses",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36
    },
    "httpStatus": {
      "name": "http_status",
      "nullable": false,
      "primary": false,
      "type": "int"
    },
    "responseBody": {
      "name": "response_body",
      "nullable": false,
      "primary": false,
      "type": "json",
      "select": false
    },
    "createdAt": {
      "name": "created_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3
    }
  }
});

export const IdempotencyRecords = new EntitySchema<DbRow>({
  "name": "IdempotencyRecords",
  "tableName": "idempotency_records",
  "columns": {
    "id": {
      "name": "id",
      "nullable": false,
      "primary": true,
      "type": "char",
      "length": 36,
      "select": false
    },
    "principalId": {
      "name": "principal_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36,
      "select": false
    },
    "sessionId": {
      "name": "session_id",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36,
      "select": false
    },
    "operation": {
      "name": "operation",
      "nullable": false,
      "primary": false,
      "type": "varchar",
      "length": 160,
      "select": false
    },
    "idempotencyKey": {
      "name": "idempotency_key",
      "nullable": false,
      "primary": false,
      "type": "text",
      "select": false
    },
    "payloadHash": {
      "name": "payload_hash",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 64,
      "select": false
    },
    "responseReference": {
      "name": "response_reference",
      "nullable": false,
      "primary": false,
      "type": "char",
      "length": 36,
      "select": false
    },
    "completedAt": {
      "name": "completed_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3,
      "select": false
    },
    "expiresAt": {
      "name": "expires_at",
      "nullable": false,
      "primary": false,
      "type": "datetime",
      "precision": 3,
      "select": false
    },
    "idempotencyKeyHash": {
      "name": "idempotency_key_hash",
      "nullable": false,
      "primary": false,
      "type": "binary",
      "length": 32,
      "select": false
    }
  }
});

export const sessionEntities = [Users, Principals, VirtualBackgrounds, Sessions, Participants, LiveStreams, StageRequests, ReactionEvents, ContentShares, MediaPreferences, ViewPreferences, Recordings, MutationResponses, IdempotencyRecords];
