import { Module } from '@nestjs/common';
import { HelpController } from './help.controller';
import { HelpService } from './help.service';
import { HelpStore } from './help.store';

@Module({ controllers: [HelpController], providers: [HelpService, HelpStore] })
export class HelpModule {}
