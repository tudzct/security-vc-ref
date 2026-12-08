import { BadRequestException, Body, Controller, Get, Post, Query, Req, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { HelpService } from './help.service';
import { SubmitSupportRequestDto } from './dto/submit-support-request.dto';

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

  @Post('support/requests')
  @ApiOperation({ summary: 'Submit a public support request' })
  async submitSupportRequest(
    @Body() input: SubmitSupportRequestDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string; data: Record<string, unknown> }> {
    const clientIp = request.ip || request.socket.remoteAddress || 'unknown';
    const result = await this.helpService.submitSupportRequest(input, clientIp, response);
    response.status(result.statusCode === 201 ? 201 : 200);
    return { message: result.message, data: result.data };
  }
}
