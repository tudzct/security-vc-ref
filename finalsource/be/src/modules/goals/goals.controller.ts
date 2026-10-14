import { Body, Controller, Get, Post, Req, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { GoalsService, type GoalsOverview } from './goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';

@ApiTags('Goals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1/goals')
export class GoalsController {
  constructor(private readonly goals: GoalsService) {}

  @Post()
  @SetMetadata('responseMessage', 'Goal created successfully')
  @ApiOperation({ summary: 'Create a savings or expense goal' })
  @ApiResponse({ status: 201, schema: { type: 'object', properties: {
    success: { type: 'boolean', example: true }, message: { type: 'string', example: 'Goal created successfully' },
    data: { type: 'object', properties: { goal_id: { type: 'integer', example: 9 } } },
  } } })
  @ApiResponse({ status: 400, description: 'Invalid amount, date order or expense category; centralized error envelope' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Cannot add Goals right now. Try again.' })
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateGoalDto): Promise<{ goal_id: number }> {
    return this.goals.create(request.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Current UTC month savings and expense goals' })
  @ApiOkResponse({ schema: { type: 'object', properties: {
    success: { type: 'boolean', example: true }, message: { type: 'string', example: 'Request completed successfully' },
    data: { type: 'object', properties: {
      savingGoal: { type: 'object', nullable: true, properties: {
        goal_id: { type: 'integer' }, goal_type: { type: 'string', enum: ['Saving'] }, target_amount: { type: 'number' }, target_achieved: { type: 'number' }, start_date: { type: 'string', format: 'date' }, end_date: { type: 'string', format: 'date' },
      } },
      expenseGoals: { type: 'array', items: { type: 'object', properties: { goal_id: { type: 'integer' }, category: { type: 'string' }, target_amount: { type: 'number' } } } },
    } },
  } } })
  @ApiResponse({ status: 401, description: 'Unauthorized; centralized error envelope' })
  @ApiResponse({ status: 500, description: '500 Internal Server Error. Try again.' })
  overview(@Req() request: AuthenticatedRequest): Promise<GoalsOverview> {
    return this.goals.overview(request.user.id);
  }
}
