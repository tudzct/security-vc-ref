import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { ExpensesService, type ExpenseBreakdown, type ExpenseSummary } from './expenses.service';

import { ExpenseBreakdownQueryDto } from './dto/expense-breakdown-query.dto';

@ApiTags('Expenses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/expenses')
export class ExpensesController {
  constructor(private readonly expenses: ExpensesService) {}

  @Get('breakdown')
  @ApiOperation({ summary: 'Selected-month spending by category with previous-month comparison' })
  @ApiQuery({ name: 'month', required: true, type: String, example: '2026-10' })
  @ApiOkResponse({ schema: { type: 'object', properties: {
    success: { type: 'boolean', example: true }, message: { type: 'string', example: 'Request completed successfully' },
    data: { type: 'object', properties: { data: { type: 'array', items: { type: 'object', properties: {
      category: { type: 'string' }, Total: { type: 'number' }, changePercent: { type: 'number', nullable: true },
      subCategories: { type: 'array', items: { type: 'object', properties: {
        item_description: { type: 'string' }, amount: { type: 'number' }, date: { type: 'string', format: 'date' },
      } } },
    } } } } },
  } } })
  @ApiResponse({ status: 400, description: 'Invalid month; centralized error envelope' })
  @ApiResponse({ status: 401, description: 'JWT authentication failure; centralized error envelope' })
  @ApiResponse({ status: 404, description: 'No input data for this month.; centralized error envelope' })
  @ApiResponse({ status: 500, description: 'Cannot load data for Expense; centralized error envelope' })
  breakdown(@Req() request: AuthenticatedRequest, @Query() query: ExpenseBreakdownQueryDto): Promise<ExpenseBreakdown> {
    return this.expenses.breakdown(request.user.id, query.month);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Monthly expense totals for the authenticated application user in the current year' })
  @ApiQuery({ name: 'userId', required: false, type: Number, description: 'Current-user compatibility parameter; JWT determines the aggregation user' })
  @ApiOkResponse({ schema: { type: 'object', properties: {
    success: { type: 'boolean', example: true }, message: { type: 'string', example: 'Request completed successfully' },
    data: { type: 'object', properties: { data: { type: 'array', items: { type: 'object', properties: {
      month: { type: 'string', example: 'Jan' }, totalExpense: { type: 'number', example: 1250 },
    } } } } },
  } } })
  @ApiResponse({ status: 401, description: 'Existing JWT authentication error in centralized envelope' })
  @ApiResponse({ status: 500, description: 'Cannot load data for Expense; centralized error envelope' })
  summary(@Req() request: AuthenticatedRequest): Promise<ExpenseSummary> {
    return this.expenses.summary(request.user.id);
  }
}
