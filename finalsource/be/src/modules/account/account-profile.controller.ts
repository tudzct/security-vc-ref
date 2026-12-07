import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, Put, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AccountProfileService } from './account-profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('v1/account')
export class AccountProfileController {
  constructor(private readonly accountProfileService: AccountProfileService) {}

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
}
