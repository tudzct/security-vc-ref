import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SavedAddressController } from './saved-address.controller';
import { SavedAddressService } from './saved-address.service';
import { SavedAddressAuditInterceptor } from './saved-address-audit.interceptor';
import { SavedAddress } from './entities/saved-address.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SavedAddress]), AuthModule],
  controllers: [SavedAddressController],
  providers: [SavedAddressService, SavedAddressAuditInterceptor],
})
export class SavedAddressModule {}
