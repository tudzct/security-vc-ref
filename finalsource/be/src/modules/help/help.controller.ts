import { Body, Controller, Get, HttpCode, HttpStatus, Ip, Post, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { FaqQueryDto } from './dto/faq-query.dto';
import { HelpError } from './help-error';
import { HelpService } from './help.service';
import { SupportRequestService } from './support-request.service';

@ApiTags('Help')
@Controller('v1')
export class HelpController {
  constructor(
    private readonly helpService: HelpService,
    private readonly supportRequests: SupportRequestService,
  ) {}

  @Get('help/topics')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List public help topics and popular questions' })
  @ApiResponse({ status: 200, description: 'Help topics retrieved' })
  topics(@Query() query: Record<string, unknown>) {
    return this.helpService.getTopics(query);
  }

  @Get('faqs')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Browse and filter public frequently asked questions' })
  @ApiResponse({ status: 200, description: 'FAQs retrieved' })
  @ApiResponse({ status: 400, description: 'Invalid FAQ filters' })
  @ApiResponse({ status: 503, description: 'Help content temporarily unavailable' })
  faqs(@Query() query: FaqQueryDto) {
    return this.helpService.getFaqs(query);
  }

  @Post('support/requests')
  @ApiOperation({ summary: 'Record a public support request' })
  @ApiResponse({ status: 201, description: 'Support request recorded' })
  @ApiResponse({ status: 200, description: 'Identical submission replayed' })
  @ApiResponse({ status: 400, description: 'Invalid request fields' })
  @ApiResponse({ status: 409, description: 'Submission identifier conflict' })
  @ApiResponse({ status: 429, description: 'Support request rate limited' })
  @ApiResponse({ status: 503, description: 'Support request storage unavailable' })
  async submitSupportRequest(
    @Body() body: CreateSupportRequestDto,
    @Query() query: Record<string, unknown>,
    @Ip() clientIp: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    if (Object.keys(query).length > 0) {
      throw new HelpError(
        HttpStatus.BAD_REQUEST,
        'VALIDATION_ERROR',
        'Please correct the highlighted fields.',
        { errors: { query: ['Query parameters are not supported.'] } },
      );
    }
    const result = await this.supportRequests.submit(body, clientIp);
    response.status(result.created ? HttpStatus.CREATED : HttpStatus.OK);
    return {
      message: 'Your support request has been recorded.',
      data: { request: result.request },
    };
  }
}
