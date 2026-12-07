import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, Param, Put, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AccountProfileService } from './account-profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { SaveAddressDto } from './dto/saved-address.dto';
import { SavedAddressService } from './saved-address.service';
import type { SavedAddressType } from './entities/customer-saved-address.entity';

@Controller('v1/account')
export class AccountProfileController {
  constructor(private readonly accountProfileService: AccountProfileService, private readonly savedAddressService: SavedAddressService) {}

  @Get('addresses')
  @HttpCode(HttpStatus.OK)
  getAddresses(@Req() request: Request, @Res({ passthrough: true }) response: Response, @Query() query: Record<string, unknown>): Promise<{ message: string; data: unknown }> {
    this.rejectQuery(query);
    if (this.hasBody(request)) throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
    return this.savedAddressService.getAddresses(request, response);
  }

  @Put('addresses/:type')
  @HttpCode(HttpStatus.OK)
  saveAddress(
    @Param('type') type: string,
    @Body() body: SaveAddressDto,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string; data: unknown }> {
    this.rejectQuery(query);
    const requiredKeys = ['expectedRevision', 'address'];
    const missingKeys = requiredKeys.filter((key) => !Object.prototype.hasOwnProperty.call(body, key));
    if (missingKeys.length > 0 || !['billing', 'shipping'].includes(type)) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
    }
    return this.savedAddressService.saveAddress(type as SavedAddressType, body, request, response);
  }

  @Get('profile')
  @HttpCode(HttpStatus.OK)
  getProfile(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<{ message: string; data: unknown }> {
    return this.accountProfileService.getProfile(request, response);
  }

  @Put('profile')
  @HttpCode(HttpStatus.OK)
  updateProfile(
    @Body() body: UpdateProfileDto,
    @Query() query: Record<string, unknown>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string; data: unknown }> {
    const requiredKeys = ['expectedRevision', 'fullName', 'displayName', 'username', 'secondaryEmail', 'phone', 'location'];
    const missingKeys = requiredKeys.filter((key) => !Object.prototype.hasOwnProperty.call(body, key));
    if (missingKeys.length > 0) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors: Object.fromEntries(missingKeys.map((key) => [key, [`${key} is required.`]])) });
    }
    if (Object.keys(query).length > 0) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', errors: { query: ['Query parameters are not supported.'] } });
    }
    return this.accountProfileService.updateProfile(body, request, response);
  }

  private rejectQuery(query: Record<string, unknown>): void {
    if (Object.keys(query).length > 0) throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
  }

  private hasBody(request: Request): boolean {
    return typeof request.body === 'object' && request.body !== null && !Array.isArray(request.body) && Object.keys(request.body as Record<string, unknown>).length > 0;
  }
}
