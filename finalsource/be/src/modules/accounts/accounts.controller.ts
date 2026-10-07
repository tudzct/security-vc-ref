import { Body, Controller, Get, Header, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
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
import { UpdateAccountDto } from './dto/update-account.dto';
import { UpdateAccountEnvelopeDto, UpdateAccountResponseDto } from './dto/update-account-response.dto';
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

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Account updated successfully')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Update an account after verifying ownership' })
  @ApiOkResponse({ type: UpdateAccountEnvelopeDto, description: 'Account updated successfully' })
  @ApiBadRequestResponse({ description: 'Invalid account data' })
  @ApiUnauthorizedResponse({ description: 'Authentication is required' })
  @ApiForbiddenResponse({ description: 'You do not have permission to edit this account information.' })
  @ApiNotFoundResponse({ description: 'Account not found.' })
  @ApiConflictResponse({ description: 'This account already exists in your list.' })
  @ApiInternalServerErrorResponse({ description: 'An error occurred while saving the data. Please try again later.' })
  update(
    @Req() request: Request & { user: AuthenticatedPrincipal },
    @Param('id', ParseIntPipe) accountId: number,
    @Body() input: UpdateAccountDto,
  ): Promise<UpdateAccountResponseDto> {
    return this.accounts.update(request.user.userId, accountId, input);
  }
}
