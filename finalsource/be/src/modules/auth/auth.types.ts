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

export interface ResendResult {
  registrationId: string;
  status: 'PENDING_EMAIL_VERIFICATION';
  expiresAt: string;
  resendAvailableAt: string;
}
