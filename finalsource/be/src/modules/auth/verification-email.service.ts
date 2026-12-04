export abstract class VerificationEmailService {
  abstract sendVerificationCode(input: {
    recipient: string;
    code: string;
    registrationId: string;
    codeVersion: number;
    expiresAt: Date;
  }): Promise<void>;

  abstract sendRecoveryLink(input: { recipient: string; recoveryCode: string; expiresAt: Date }): Promise<void>;
}
