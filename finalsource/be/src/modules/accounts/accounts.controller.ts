import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiBearerAuth, ApiOkResponse, ApiTags, ApiUnauthorizedResponse, ApiInternalServerErrorResponse } from '@nestjs/swagger';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { CreateAccountDto } from './dto/create-account.dto';
import { AccountsService } from './accounts.service';
import { UpdateAccountDto } from './dto/update-account.dto';
import { ApiForbiddenResponse, ApiNotFoundResponse } from '@nestjs/swagger';

@ApiTags('Accounts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/accounts')
export class AccountsController {
  constructor(private readonly accounts: AccountsService) {}
  @Delete(':id')
  @SetMetadata('responseMessage', 'Account deleted successfully')
  @ApiOkResponse({ description: 'Success envelope data.deleted_account_id identifies the permanently deleted account.' })
  @ApiNotFoundResponse({ description: 'Account not found or not owned by current user' })
  @ApiUnauthorizedResponse({ description: 'Invalid or expired access token' })
  @ApiInternalServerErrorResponse({ description: 'A system error occurred; it was not possible to delete the account and related transactions.' })
  deleteAccount(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.accounts.deleteAccount(request.user.id, id);
  }

  @Get(':id')
  @SetMetadata('responseMessage', 'Account details retrieved successfully')
  @ApiOkResponse({ description: 'Success envelope data: id, bank_name, account_type, branch_name, nullable account_number_full, numeric Balance, recent_transactions (up to five, date descending then ID descending; all statuses). Each transaction: date YYYY-MM-DD, numeric amount, description, status, nullable decimal-string receipt_id, type.' })
  @ApiForbiddenResponse({ description: 'You do not have permission to view this account information.' })
  @ApiNotFoundResponse({ description: 'This account was not found.' })
  @ApiUnauthorizedResponse({ description: 'Invalid or expired access token' })
  @ApiInternalServerErrorResponse({ description: 'An error occurred while loading account data. Please try again later.' })
  getAccount(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.accounts.getAccount(request.user.id, id);
  }

  @Put(':id')
  @SetMetadata('responseMessage', 'Account updated successfully')
  @ApiOkResponse({ description: 'data.account: account_id, user_id, bank_name, account_type, branch_name, account_number_full, account_number_last_4, balance, updated_at.' })
  @ApiBadRequestResponse({ description: 'Field validation messages in safe error envelope' })
  @ApiForbiddenResponse({ description: 'You do not have permission to edit this account information.' })
  @ApiNotFoundResponse({ description: 'Account not found' })
  @ApiConflictResponse({ description: 'This account already exists in your list.' })
  @ApiUnauthorizedResponse({ description: 'Invalid or expired access token' })
  @ApiInternalServerErrorResponse({ description: 'An error occurred while saving the data. Please try again later.' })
  updateAccount(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAccountDto) {
    return this.accounts.updateAccount(request.user.id, id, dto);
  }
  @Post()
  @SetMetadata('responseMessage', 'Account created successfully')
  @ApiCreatedResponse({ description: 'Success envelope data.account: id, user_id, bank_name, account_type, branch_name, account_number_last_4, numeric balance.' })
  @ApiBadRequestResponse({ description: 'Field validation messages in safe error envelope' })
  @ApiConflictResponse({ description: 'This account already exists in your list.' })
  @ApiInternalServerErrorResponse({ description: 'Unable to add account at this time. Please try again later.' })
  createAccount(@Req() request: AuthenticatedRequest, @Body() dto: CreateAccountDto) {
    return this.accounts.createAccount(request.user.id, dto);
  }

  @Get()
  @ApiOkResponse({ description: 'Success envelope data: user_id and accounts array of id, bank_name, account_type, branch_name, account_number_last_4, numeric balance.' })
  @ApiUnauthorizedResponse({ description: 'Invalid or expired access token' })
  @ApiInternalServerErrorResponse({ description: 'A system error has occurred, please try again later.' })
  listAccounts(@Req() request: AuthenticatedRequest) {
    return this.accounts.listAccounts(request.user.id);
  }
}
