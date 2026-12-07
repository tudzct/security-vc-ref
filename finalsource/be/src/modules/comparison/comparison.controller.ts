import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Put, Query, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { ComparisonService, type ComparisonOperationResponse } from './comparison.service';

@ApiTags('comparison')
@Controller('v1/comparison')
export class ComparisonController {
  constructor(private readonly comparisonService: ComparisonService) {}

  @Get()
  @ApiOperation({ summary: 'Read the current browser comparison' })
  getComparison(
    @Req() request: Request,
    @Query() query: Record<string, unknown>,
    @Body() body: unknown,
  ): Promise<ComparisonOperationResponse> {
    this.rejectUnsupportedInputs(query, body);
    return this.comparisonService.getComparison(request);
  }

  @Put('items/:variantId')
  @ApiOperation({ summary: 'Ensure a product configuration is included in browser comparison' })
  includeVariant(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('variantId', new ParseUUIDPipe({
      exceptionFactory: () => new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Please correct the highlighted fields.',
      }),
    })) variantId: string,
    @Query() query: Record<string, unknown>,
    @Body() body: unknown,
  ): Promise<ComparisonOperationResponse> {
    this.rejectUnsupportedInputs(query, body);
    return this.comparisonService.includeVariant(request, response, variantId);
  }

  @Delete('items/:variantId')
  @ApiOperation({ summary: 'Ensure a product configuration is absent from browser comparison' })
  excludeVariant(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('variantId', new ParseUUIDPipe({
      exceptionFactory: () => new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Please correct the highlighted fields.',
      }),
    })) variantId: string,
    @Query() query: Record<string, unknown>,
    @Body() body: unknown,
  ): Promise<ComparisonOperationResponse> {
    this.rejectUnsupportedInputs(query, body);
    return this.comparisonService.excludeVariant(request, response, variantId);
  }

  private rejectUnsupportedInputs(query: Record<string, unknown>, body: unknown): void {
    if (Object.keys(query).length > 0 || body !== undefined) {
      throw new BadRequestException({ code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.' });
    }
  }
}
