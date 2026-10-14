import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { BillsService, type UpcomingBill } from './bills.service';

@ApiTags('Bills')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/bills')
export class BillsController {
  constructor(private readonly bills: BillsService) {}

  @Get()
  @ApiOperation({ summary: 'Recurring bills due from today through 30 days ahead, inclusive (UTC)' })
  @ApiOkResponse({ schema: { type: 'object', properties: {
    success: { type: 'boolean', example: true }, message: { type: 'string', example: 'Request completed successfully' },
    data: { type: 'array', items: { type: 'object', properties: {
      billId: { type: 'integer' }, userId: { type: 'integer' }, itemDescription: { type: 'string' },
      logoUrl: { type: 'string' }, dueDate: { type: 'string', format: 'date' },
      lastChargeDate: { type: 'string', format: 'date' }, Amount: { type: 'number' },
    } } },
  } } })
  @ApiResponse({ status: 401, description: 'Unauthorized; centralized error envelope' })
  @ApiResponse({ status: 500, description: 'Failed to fetch bills; centralized error envelope' })
  upcoming(@Req() request: AuthenticatedRequest): Promise<UpcomingBill[]> {
    return this.bills.upcoming(request.user.id);
  }
}
