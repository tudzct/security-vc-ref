import { BadRequestException, Controller, Get, HttpCode, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { FaqQueryDto, HelpTopicsQueryDto } from './dto/faq-query.dto';
import { HelpApiError } from './help-api.error';
import { HelpService } from './help.service';

const VALIDATION_MESSAGE = 'Please correct the highlighted fields.';

@Controller('v1')
export class HelpController {
  constructor(private readonly help: HelpService) {}

  @Get('help/topics')
  @HttpCode(200)
  getTopics(@Req() request: Request, @Query() _query: HelpTopicsQueryDto): { message: string; data: ReturnType<HelpService['getTopics']> } {
    this.assertQueryKeys(request, []);
    return { message: 'Help topics retrieved.', data: this.help.getTopics() };
  }

  @Get('faqs')
  @HttpCode(200)
  getFaqs(@Req() request: Request, @Query() query: FaqQueryDto): { message: string; data: ReturnType<HelpService['getFaqs']> } {
    this.assertQueryKeys(request, ['q', 'topic']);
    try {
      return { message: 'FAQs retrieved.', data: this.help.getFaqs(query) };
    } catch (error: unknown) {
      if (error instanceof RangeError) throw new BadRequestException({ message: VALIDATION_MESSAGE, code: 'VALIDATION_ERROR' });
      throw new HelpApiError(503, 'Help content is temporarily unavailable. Please try again later.');
    }
  }

  private assertQueryKeys(request: Request, allowed: string[]): void {
    const query = new URL(request.originalUrl, 'http://localhost').searchParams;
    const keys = [...query.keys()];
    if (keys.some((key) => !allowed.includes(key)) || allowed.some((key) => query.getAll(key).length > 1)) {
      throw new BadRequestException({ message: VALIDATION_MESSAGE, code: 'VALIDATION_ERROR' });
    }
  }
}
