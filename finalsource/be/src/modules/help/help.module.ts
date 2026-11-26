import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SupportRequestEntity } from './entities/support-request.entity';
import { HelpController } from './help.controller';
import { HelpService } from './help.service';
import { HelpStore } from './help.store';
import { SupportRequestService } from './support-request.service';

@Module({
  imports: [TypeOrmModule.forFeature([SupportRequestEntity]), AuthModule],
  controllers: [HelpController],
  providers: [HelpService, HelpStore, SupportRequestService],
})
export class HelpModule {}
