import { Body, Controller, Get, Header, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedPrincipal } from '../auth/jwt.strategy';
import { AccountsService } from './accounts.service';
import { AccountListEnvelopeDto, AccountListResponseDto } from './dto/account-list-response.dto';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateAccountEnvelopeDto, CreateAccountResponseDto } from './dto/create-account-response.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';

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

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ResponseMessage('Account created successfully')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Create an account owned by the authenticated user' })
  @ApiCreatedResponse({ type: CreateAccountEnvelopeDto, description: 'Account created successfully' })
  @ApiBadRequestResponse({ description: 'Invalid account data' })
  @ApiUnauthorizedResponse({ description: 'Authentication is required' })
  @ApiConflictResponse({ description: 'This account already exists in your list.' })
  @ApiInternalServerErrorResponse({ description: 'Unable to add account at this time. Please try again later.' })
  create(
    @Req() request: Request & { user: AuthenticatedPrincipal },
    @Body() input: CreateAccountDto,
  ): Promise<CreateAccountResponseDto> {
    return this.accounts.create(request.user.userId, input);
  }
}
