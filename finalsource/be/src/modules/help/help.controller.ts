import { Controller, Get, Query } from '@nestjs/common';
import { FaqQueryDto } from './dto/faq-query.dto';
import { helpError } from './help-error';
import { HelpService } from './help.service';

@Controller('v1/help')
export class HelpTopicsController {
  constructor(private readonly help: HelpService) {}

  @Get('topics')
  getTopics(@Query() query: Record<string, unknown>) {
    const keys = Object.keys(query);
    if (keys.length > 0) {
      throw helpError.validation(Object.fromEntries(keys.map((key) => [key, ['This query parameter is not supported.']])));
    }
    return this.help.getTopics();
  }
}

@Controller('v1/faqs')
export class FaqController {
  constructor(private readonly help: HelpService) {}

  @Get()
  getFaqs(@Query() query: FaqQueryDto) {
    return this.help.getFaqs(query);
  }
}
