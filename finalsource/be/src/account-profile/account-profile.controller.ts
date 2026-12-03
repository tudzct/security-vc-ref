import { Body, Controller, Get, Put, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthError } from '../auth/auth-error';
import { AuthService } from '../auth/auth.service';
import { AccountProfileError, profileValidationError } from './account-profile-error';
import { AccountProfileService } from './account-profile.service';
import { UpdateAccountProfileDto } from './dto/update-account-profile.dto';

@ApiTags('account-profile')
@Controller('v1/account/profile')
export class AccountProfileController {
  constructor(private readonly profiles: AccountProfileService, private readonly auth: AuthService) {}

  @Get()
  @ApiOperation({ summary: 'Read the authenticated customer profile' })
  async get(@Req() request: Request) {
    this.requireNoQuery(request);
    this.requireEmptyBody(request);
    const customerId = await this.getCustomerId(request);
    return this.profiles.get(customerId);
  }

  @Put()
  @ApiOperation({ summary: 'Update the authenticated customer profile' })
  async update(@Req() request: Request, @Body() body: UpdateAccountProfileDto) {
    this.requireNoQuery(request);
    const customerId = await this.getCustomerId(request);
    return this.profiles.update(customerId, body, request.body);
  }

  private async getCustomerId(request: Request): Promise<string> {
    const cookie = (request.headers.cookie ?? '')
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('clicon_session='));
    const token = cookie?.slice('clicon_session='.length) ?? null;
    try {
      const session = await this.auth.readSession(token);
      const user = session.data.user;
      if (typeof user !== 'object' || user === null || !('id' in user) || typeof user.id !== 'string') {
        throw new AccountProfileError(503, 'Your profile is temporarily unavailable. Please try again later.');
      }
      return user.id;
    } catch (error) {
      if (error instanceof AccountProfileError) throw error;
      if (error instanceof AuthError && error.getStatus() === 401) {
        throw new AccountProfileError(401, 'You must sign in to continue.');
      }
      if (error instanceof AuthError) {
        throw new AccountProfileError(503, 'Your profile is temporarily unavailable. Please try again later.');
      }
      throw new AccountProfileError(503, 'Your profile is temporarily unavailable. Please try again later.');
    }
  }

  private requireNoQuery(request: Request): void {
    if (Object.keys(request.query ?? {}).length > 0) throw profileValidationError();
  }

  private requireEmptyBody(request: Request): void {
    const body: unknown = request.body;
    if (body !== undefined && body !== null && (typeof body !== 'object' || Object.keys(body).length > 0)) {
      throw profileValidationError();
    }
  }
}
