import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HelpService } from './help.service';

@ApiTags('help')
@Controller('v1')
export class HelpController {
  constructor(private readonly helpService: HelpService) {}

  @Get('help/topics')
  @ApiOperation({ summary: 'Get public help topics and popular questions' })
  getTopics(@Query() query: Record<string, unknown>) {
    if (Object.keys(query).length > 0) throw new BadRequestException('Please correct the highlighted fields.');
    return { message: 'Help topics retrieved.', data: this.helpService.getTopics() };
  }

  @Get('faqs')
  @ApiOperation({ summary: 'Search published help FAQs' })
  getFaqs(@Query() query: Record<string, unknown>) {
    return { message: 'FAQs retrieved.', data: this.helpService.getFaqs(query) };
  }
}
