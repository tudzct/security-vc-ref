import { Controller, Get, Header, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiInternalServerErrorResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedPrincipal } from '../auth/jwt.strategy';
import { AccountsService } from './accounts.service';
import { AccountListEnvelopeDto, AccountListResponseDto } from './dto/account-list-response.dto';

@ApiTags('Accounts')
@ApiBearerAuth()
@Controller('v1/accounts')
@UseGuards(JwtAuthGuard)
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'List accounts owned by the authenticated user' })
  @ApiOkResponse({ type: AccountListEnvelopeDto })
  @ApiUnauthorizedResponse({ description: 'Authentication is required' })
  @ApiInternalServerErrorResponse({ description: 'A system error has occurred, please try again later.' })
  list(@Req() request: Request & { user: AuthenticatedPrincipal }): Promise<AccountListResponseDto> {
    return this.accounts.list(request.user.userId);
  }
}
