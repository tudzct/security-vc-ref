import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Put, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AccountError } from './account-error';
import { AccountService } from './account.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

const sessionCookie = 'clicon_session';

@ApiTags('Account profile')
@Controller('v1/account/profile')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read the authenticated customer profile' })
  @ApiResponse({ status: 200, description: 'Current profile returned' })
  getProfile(@Headers('cookie') cookieHeader: string | undefined, @Query() query: Record<string, unknown>, @Req() request: Request) {
    this.assertNoExtraInput(query, request.body);
    return this.accountService.getProfile(readCookie(cookieHeader, sessionCookie));
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace the editable authenticated customer profile fields' })
  @ApiResponse({ status: 200, description: 'Profile updated' })
  updateProfile(@Headers('cookie') cookieHeader: string | undefined, @Query() query: Record<string, unknown>, @Body() body: UpdateProfileDto) {
    this.assertNoExtraInput(query);
    return this.accountService.updateProfile(readCookie(cookieHeader, sessionCookie), body);
  }

  private assertNoExtraInput(query: Record<string, unknown>, body?: unknown): void {
    const bodyHasKeys = typeof body === 'object' && body !== null && Object.keys(body).length > 0;
    if (Object.keys(query).length > 0 || bodyHasKeys) {
      throw new AccountError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Please correct the highlighted fields.');
    }
  }
}

function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const item of header.split(';')) {
    const separator = item.indexOf('=');
    if (separator < 0 || item.slice(0, separator).trim() !== name) continue;
    try { return decodeURIComponent(item.slice(separator + 1).trim()); } catch { return undefined; }
  }
  return undefined;
}
