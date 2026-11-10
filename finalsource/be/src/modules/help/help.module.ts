import { Module } from '@nestjs/common';
import { FaqController, HelpTopicsController } from './help.controller';
import { HelpService } from './help.service';

@Module({
  controllers: [HelpTopicsController, FaqController],
  providers: [HelpService],
})
export class HelpModule {}
