export interface ServiceResult<T> {
  message: string;
  data: T;
}

export interface RegisterResult {
  registrationId: string;
  email: string;
  status: 'PENDING_EMAIL_VERIFICATION';
  expiresAt: string;
  resendAvailableAt: string;
}

export interface VerifyResult {
  user: {
    id: string;
    fullName: string;
    email: string;
    status: 'ACTIVE';
    emailVerified: true;
  };
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  status: 'ACTIVE';
  emailVerified: true;
}

export interface SessionData {
  user: SessionUser;
  session: { expiresAt: string };
}

export interface LoginOutcome {
  credential: string;
  result: ServiceResult<SessionData>;
}

export interface ResendResult {
  registrationId: string;
  status: 'PENDING_EMAIL_VERIFICATION';
  expiresAt: string;
  resendAvailableAt: string;
}

export interface RecoveryAcceptedResult {
  status: 'REQUEST_ACCEPTED';
}

export interface PasswordResetResult {
  status: 'PASSWORD_RESET';
}

export interface ChangePasswordResult {
  requiresSignIn: true;
}
