import { Body, Controller, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { supportValidationError } from './support-api.error';
import { SupportService } from './support.service';

@Controller('v1/support')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Post('requests')
  @HttpCode(HttpStatus.CREATED)
  async submit(
    @Body() body: CreateSupportRequestDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ message: string; data: { request: { reference: string; status: 'RECEIVED'; receivedAt: string } } }> {
    if (Object.keys(request.query ?? {}).length > 0) throw supportValidationError();
    const clientIp = request.ip || request.socket.remoteAddress || '';
    const outcome = await this.support.submit(body, clientIp);
    response.status(outcome.statusCode);
    return {
      message: 'Your support request has been recorded.',
      data: { request: outcome.request },
    };
  }
}
