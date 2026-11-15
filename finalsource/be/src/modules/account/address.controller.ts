import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Param, Put, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AccountError } from './account-error';
import { AccountService } from './account.service';
import { AddressTypeParamsDto, SaveAddressDto } from './dto/saved-address.dto';

const sessionCookie = 'clicon_session';

@ApiTags('Account saved addresses')
@Controller('v1/account/addresses')
export class AddressController {
  constructor(private readonly accountService: AccountService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Read the authenticated customer saved-address slots' })
  @ApiResponse({ status: 200, description: 'Saved addresses retrieved' })
  getAddresses(@Headers('cookie') cookie: string | undefined, @Query() query: Record<string, unknown>, @Req() request: Request) {
    this.assertNoExtraInput(query, request.body);
    return this.accountService.getAddresses(readCookie(cookie, sessionCookie));
  }

  @Put(':type')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace one authenticated customer saved-address slot' })
  @ApiResponse({ status: 200, description: 'Saved address updated' })
  saveAddress(
    @Headers('cookie') cookie: string | undefined,
    @Param() parameters: AddressTypeParamsDto,
    @Query() query: Record<string, unknown>,
    @Body() body: SaveAddressDto,
  ) {
    this.assertNoExtraInput(query);
    return this.accountService.saveAddress(readCookie(cookie, sessionCookie), parameters.type, body);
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
