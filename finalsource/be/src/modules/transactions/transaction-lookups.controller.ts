import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../categories/category.entity';
import { JwtAuthGuard, type AuthenticatedRequest } from '../auth/jwt-auth.guard';

@ApiTags('Transaction selectors')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('v1')
export class TransactionLookupsController {
  constructor(@InjectRepository(Category) private readonly categories: Repository<Category>) {}
  @Get('categories')
  @ApiOkResponse({ description: 'Owned categories: data array of category_id and name' })
  async listCategories(@Req() request: AuthenticatedRequest) {
    const rows = await this.categories.find({ where: { userId: request.user.id }, order: { id: 'ASC' } });
    return rows.map((row) => ({ category_id: row.id, name: row.name }));
  }
}
