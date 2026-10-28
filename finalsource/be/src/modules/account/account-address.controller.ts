import { Body, Controller, Get, HttpCode, HttpStatus, Param, Put, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JsonContentTypeGuard } from '../auth/json-content-type.guard';
import { AccountAddressRequestGuard } from './account-address-request.guard';
import { AccountAddressService } from './account-address.service';
import { SaveAccountAddressDto } from './dto/save-account-address.dto';
import type { AccountAddressType } from './entities/account-address.entity';

const sessionCookieName = 'clicon_session';
@ApiTags('account-addresses')
@Controller('v1/account/addresses')
@UseGuards(AccountAddressRequestGuard)
export class AccountAddressController {
  constructor(private readonly addresses: AccountAddressService) {}
  @Get() @HttpCode(HttpStatus.OK) @ApiOperation({ summary: 'Retrieve both saved address slots' }) @ApiResponse({ status: 200 })
  async getAddresses(@Req() request: Request) { return { message: 'Saved addresses retrieved.', data: await this.addresses.getAddresses(this.readCookie(request.headers.cookie)) }; }
  @Put(':type') @UseGuards(JsonContentTypeGuard) @HttpCode(HttpStatus.OK) @ApiOperation({ summary: 'Replace one saved address slot' }) @ApiResponse({ status: 200 })
  async saveAddress(@Req() request: Request, @Param('type') type: AccountAddressType, @Body() dto: SaveAccountAddressDto) {
    return { message: type === 'billing' ? 'Billing address saved.' : 'Shipping address saved.', data: await this.addresses.saveAddress(this.readCookie(request.headers.cookie), type, dto) };
  }
  private readCookie(header: string | undefined): string | null {
    if (!header) return null;
    const values = header.split(';').map((part) => part.trim()).filter((part) => part.startsWith(`${sessionCookieName}=`));
    if (values.length !== 1) return null;
    try { return decodeURIComponent(values[0].slice(sessionCookieName.length + 1)); } catch { return null; }
  }
}
