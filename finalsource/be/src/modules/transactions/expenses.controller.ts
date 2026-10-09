import { Controller, Get, Header, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiInternalServerErrorResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedPrincipal } from '../auth/jwt.strategy';
import { ExpenseSummaryQueryDto } from './dto/expense-summary-query.dto';
import { ExpenseSummaryResponseDto } from './dto/expense-summary-response.dto';
import { TransactionsService } from './transactions.service';

type AuthenticatedRequest = Request & { user: AuthenticatedPrincipal };

@ApiTags('Expenses')
@ApiBearerAuth()
@Controller('v1/expenses')
@UseGuards(JwtAuthGuard)
export class ExpensesController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get('summary')
  @Header('Cache-Control', 'no-store')
  @ResponseMessage('Expense summary loaded successfully')
  @ApiOperation({ summary: 'Get current-year monthly expenses for the authenticated user' })
  @ApiOkResponse({ type: ExpenseSummaryResponseDto, description: 'Monthly expense summary loaded' })
  @ApiUnauthorizedResponse({ description: 'Authentication is required' })
  @ApiInternalServerErrorResponse({ description: 'Cannot load data for Expense.' })
  summary(@Req() request: AuthenticatedRequest, @Query() query: ExpenseSummaryQueryDto): Promise<ExpenseSummaryResponseDto> {
    void query.userId;
    return this.transactionsService.expenseSummary(request.user.userId);
  }
}
