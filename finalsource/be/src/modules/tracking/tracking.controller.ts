import { Body, Controller, Headers, Post, Query } from '@nestjs/common';
import { CartTokenService } from '../cart/cart-token.service';
import { TrackOrderDto } from './dto/track-order.dto';
import { trackingError } from './tracking-error';
import { TrackingService } from './tracking.service';

@Controller('v1/orders')
export class TrackingController {
  constructor(private readonly tracking: TrackingService, private readonly tokens: CartTokenService) {}

  @Post('track')
  track(@Headers('cookie') cookie: string | undefined, @Query() query: Record<string, string>, @Body() body: TrackOrderDto) {
    if (Object.keys(query).length > 0) throw trackingError.validation({ query: ['Query parameters are not accepted.'] });
    const context = this.tokens.verify(this.tokens.readCookie(cookie));
    if (!context) throw trackingError.notFound();
    return this.tracking.lookup(body, context.tokenHash);
  }
}
