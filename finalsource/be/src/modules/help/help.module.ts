import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { HelpController } from './help.controller';
import { HelpService } from './help.service';
import { SupportRequestEntity } from './entities/support-request.entity';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([SupportRequestEntity])],
  controllers: [HelpController],
  providers: [HelpService],
})
export class HelpModule {}
