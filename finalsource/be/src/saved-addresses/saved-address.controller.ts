import { Body, Controller, Get, HttpCode, HttpStatus, Param, Put, Req, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthError } from '../auth/auth-error';
import { AuthService } from '../auth/auth.service';
import { SaveAddressRequestDto } from './dto/saved-address.dto';
import { SavedAddressError, savedAddressValidationError } from './saved-address-error';
import { SavedAddressService } from './saved-address.service';
import { SavedAddressAuditInterceptor } from './saved-address-audit.interceptor';

@ApiTags('saved-addresses')
@Controller('v1/account/addresses')
@UseInterceptors(SavedAddressAuditInterceptor)
export class SavedAddressController {
  constructor(private readonly addresses: SavedAddressService, private readonly auth: AuthService) {}

  @Get()
  @ApiOperation({ summary: 'Read the authenticated customer billing and shipping address slots' })
  async get(@Req() request: Request) {
    this.requireNoQuery(request);
    this.requireEmptyBody(request);
    return this.addresses.get(await this.getCustomerId(request));
  }

  @Put(':type')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create or replace one authenticated customer address slot' })
  async save(@Param('type') type: string, @Body() body: SaveAddressRequestDto, @Req() request: Request) {
    this.requireNoQuery(request);
    return this.addresses.save(await this.getCustomerId(request), type, body, request.body);
  }

  private async getCustomerId(request: Request): Promise<string> {
    const cookie = (request.headers.cookie ?? '').split(';').map((part) => part.trim())
      .find((part) => part.startsWith('clicon_session='));
    const token = cookie?.slice('clicon_session='.length) ?? null;
    try {
      const session = await this.auth.readSession(token);
      const user = session.data.user;
      if (typeof user !== 'object' || user === null || !('id' in user) || typeof user.id !== 'string') {
        throw new SavedAddressError(503, 'Saved addresses are temporarily unavailable. Please try again later.');
      }
      return user.id;
    } catch (error) {
      if (error instanceof SavedAddressError) throw error;
      if (error instanceof AuthError && error.getStatus() === HttpStatus.UNAUTHORIZED) {
        throw new SavedAddressError(HttpStatus.UNAUTHORIZED, 'You must sign in to continue.');
      }
      throw new SavedAddressError(HttpStatus.SERVICE_UNAVAILABLE, 'Saved addresses are temporarily unavailable. Please try again later.');
    }
  }

  private requireNoQuery(request: Request): void {
    if (Object.keys(request.query ?? {}).length > 0) throw savedAddressValidationError();
  }

  private requireEmptyBody(request: Request): void {
    const body: unknown = request.body;
    if (body !== undefined && body !== null && (typeof body !== 'object' || Object.keys(body).length > 0)) {
      throw savedAddressValidationError();
    }
  }
}
