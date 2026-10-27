import { Body, Controller, Get, HttpCode, HttpStatus, Put, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JsonContentTypeGuard } from '../auth/json-content-type.guard';
import { AccountProfileService } from './account-profile.service';
import { UpdateAccountProfileDto } from './dto/update-account-profile.dto';
import { ProfileRequestGuard } from './profile-request.guard';

const sessionCookieName = 'clicon_session';

@ApiTags('account-profile')
@Controller('v1/account/profile')
@UseGuards(ProfileRequestGuard)
export class AccountProfileController {
  constructor(private readonly profiles: AccountProfileService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve the authenticated customer profile' })
  @ApiResponse({ status: 200 })
  async getProfile(@Req() request: Request) {
    return { message: 'Profile retrieved.', data: await this.profiles.getProfile(this.readSessionCookie(request.headers.cookie)) };
  }

  @Put()
  @UseGuards(JsonContentTypeGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Replace the authenticated customer editable profile fields' })
  @ApiResponse({ status: 200 })
  async updateProfile(@Req() request: Request, @Body() dto: UpdateAccountProfileDto) {
    return { message: 'Profile updated.', data: await this.profiles.updateProfile(this.readSessionCookie(request.headers.cookie), dto) };
  }

  private readSessionCookie(header: string | undefined): string | null {
    if (!header) return null;
    const values = header.split(';').map((part) => part.trim()).filter((part) => part.startsWith(`${sessionCookieName}=`));
    if (values.length !== 1) return null;
    try {
      return decodeURIComponent(values[0].slice(sessionCookieName.length + 1));
    } catch {
      return null;
    }
  }
}
