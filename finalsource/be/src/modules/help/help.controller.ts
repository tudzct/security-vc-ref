import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { FaqQueryDto } from './dto/faq-query.dto';
import { HelpService } from './help.service';

@ApiTags('Help')
@Controller('v1')
export class HelpController {
  constructor(private readonly helpService: HelpService) {}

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
}
