import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupportRequestRateLimitSubjectEntity } from './entities/support-request-rate-limit-subject.entity';
import { SupportRequestEntity } from './entities/support-request.entity';
import { SupportController } from './support.controller';
import { SupportService } from './support.service';

@Module({
  imports: [TypeOrmModule.forFeature([SupportRequestEntity, SupportRequestRateLimitSubjectEntity])],
  controllers: [SupportController],
  providers: [SupportService],
})
export class SupportModule {}
