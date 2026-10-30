import { Body, Controller, Ip, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CreateSupportRequestDto } from './dto/create-support-request.dto';
import { supportError } from './support-error';
import { SupportService } from './support.service';

@Controller('v1/support/requests')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Post()
  async submit(
    @Body() dto: CreateSupportRequestDto,
    @Query() query: Record<string, unknown>,
    @Ip() clientIp: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const queryKeys = Object.keys(query);
    if (queryKeys.length > 0) {
      throw supportError.validation(Object.fromEntries(queryKeys.map((key) => [key, ['This query parameter is not supported.']])));
    }
    const result = await this.support.submit(dto, clientIp);
    response.status(result.created ? 201 : 200);
    return { message: result.message, data: result.data };
  }
}
