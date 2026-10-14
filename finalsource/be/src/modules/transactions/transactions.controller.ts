import { Body, Controller, Get, Post, Query, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { CreateTransactionPipe }
from './dto/create-transaction.dto';
import type { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionQueryDto } from './dto/transaction-query.dto';
import { TransactionsService, type TransactionList } from './transactions.service';

@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/transactions')
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Post()
  @SetMetadata('responseMessage', 'Transaction created successfully')
  @ApiCreatedResponse({ description: 'Transaction domain payload including category_id inside the success envelope' })
  @ApiResponse({ status: 400, description: 'Invalid or missing transaction data; centralized error envelope' })
  create(@Req() request: AuthenticatedRequest, @Body(new CreateTransactionPipe()) input: CreateTransactionDto) {
    return this.transactions.create(request.user.id, input);
  }

  @Get()
  @ApiOkResponse({ description: 'Completed transactions scoped to the authenticated application user', schema: {
    type: 'object', properties: {
      success: { type: 'boolean', example: true }, message: { type: 'string', example: 'Request completed successfully' },
      data: { type: 'object', properties: {
        data: { type: 'array', items: { type: 'object', properties: {
          transactionId: { type: 'integer' }, accountId: { type: 'integer' }, transactionDate: { type: 'string', format: 'date-time' },
          type: { type: 'string', enum: ['Revenue', 'Expense'] }, itemDescription: { type: 'string' }, shopName: { type: 'string' },
          amount: { type: 'number' }, paymentMethod: { type: 'string' }, status: { type: 'string' },
          receiptId: { type: 'integer', nullable: true }, createdAt: { type: 'string', format: 'date-time' },
        } } }, total: { type: 'integer' }, hasMore: { type: 'boolean' },
      } },
    },
  } })
  @ApiResponse({ status: 400, description: 'Invalid query; centralized error envelope' })
  @ApiResponse({ status: 401, description: 'Unauthorized; centralized error envelope' })
  @ApiResponse({ status: 500, description: 'Internal server error; centralized error envelope' })
  list(@Req() request: AuthenticatedRequest, @Query() query: TransactionQueryDto): Promise<TransactionList> {
    return this.transactions.list(request.user.id, query);
  }
}
