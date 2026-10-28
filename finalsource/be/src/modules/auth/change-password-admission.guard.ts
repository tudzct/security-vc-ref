import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { ChangePasswordService } from './change-password.service';
import { SessionAuthService } from './session-auth.service';
import { authError, AuthHttpException } from './auth-error';

export interface ChangePasswordRequest extends Request {
  changePasswordContext?: { readonly customerId: string; readonly sessionToken: string };
}

@Injectable()
export class ChangePasswordAdmissionGuard implements CanActivate {
  constructor(private readonly sessions: SessionAuthService, private readonly passwords: ChangePasswordService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ChangePasswordRequest>();
    const sessionToken = this.readSessionCookie(request.headers.cookie);
    if (!sessionToken) throw authError.passwordChangeUnauthenticated();
    let customerId: string;
    try {
      customerId = await this.sessions.resolveCustomerId(sessionToken);
    } catch (error: unknown) {
      if (error instanceof AuthHttpException && error.getStatus() === 401) throw authError.passwordChangeUnauthenticated();
      throw error;
    }
    const ip = request.ip ?? request.socket.remoteAddress;
    if (!ip) throw authError.passwordChangeUnavailable();
    await this.passwords.admit(customerId, ip);
    request.changePasswordContext = { customerId, sessionToken };
    return true;
  }

  private readSessionCookie(header: string | undefined): string | null {
    if (!header) return null;
    const values = header.split(';').map((part) => part.trim()).filter((part) => part.startsWith('clicon_session='));
    if (values.length !== 1) return null;
    try { return decodeURIComponent(values[0].slice('clicon_session='.length)); } catch { return null; }
  }
}
