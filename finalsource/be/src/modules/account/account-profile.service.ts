import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AuthHttpException } from '../auth/auth-error';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { SessionAuthService } from '../auth/session-auth.service';
import { accountProfileError, AccountProfileHttpException } from './account-error';
import { UpdateAccountProfileDto } from './dto/update-account-profile.dto';

interface ProfileLocation {
  readonly countryCode: string;
  readonly regionCode: string;
  readonly postalCode: string;
}

interface ProfileSnapshot {
  readonly id: string;
  readonly revision: number;
  readonly fullName: string;
  readonly displayName: string | null;
  readonly username: string | null;
  readonly email: string;
  readonly secondaryEmail: string | null;
  readonly phone: string | null;
  readonly location: ProfileLocation | null;
  readonly avatarUrl: string | null;
}

export interface AccountProfileData {
  readonly profile: ProfileSnapshot;
  readonly locationOptions: readonly [{ readonly code: 'US'; readonly name: 'United States'; readonly regions: readonly [{ readonly code: 'CA'; readonly name: 'California' }] }];
}

const locationOptions: AccountProfileData['locationOptions'] = [{ code: 'US', name: 'United States', regions: [{ code: 'CA', name: 'California' }] }];
const profileSelections: string[] = [
  'customer.displayName',
  'customer.username',
  'customer.secondaryEmail',
  'customer.phone',
  'customer.profileCountryCode',
  'customer.profileRegionCode',
  'customer.profilePostalCode',
  'customer.avatarUrl',
];

@Injectable()
export class AccountProfileService {
  private readonly logger = new Logger('AccountProfileSecurityEvent');

  constructor(
    @InjectRepository(CustomerEntity) private readonly customers: Repository<CustomerEntity>,
    private readonly dataSource: DataSource,
    private readonly sessions: SessionAuthService,
  ) {}

  async getProfile(token: string | null): Promise<AccountProfileData> {
    const customerId = await this.resolveCustomerId(token);
    try {
      const customer = await this.customers.createQueryBuilder('customer')
        .addSelect(profileSelections)
        .where('customer.id = :customerId', { customerId })
        .getOne();
      if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw accountProfileError.unauthenticated();
      this.record('PROFILE_READ', 'SUCCESS');
      return this.toData(customer);
    } catch (error: unknown) {
      if (error instanceof AccountProfileHttpException) throw error;
      this.record('PROFILE_READ', 'FAILED');
      throw accountProfileError.unavailable();
    }
  }

  async updateProfile(token: string | null, dto: UpdateAccountProfileDto): Promise<AccountProfileData> {
    const customerId = await this.resolveCustomerId(token);
    try {
      const customer = await this.dataSource.transaction(async (manager) => {
        const repository = manager.getRepository(CustomerEntity);
        const locked = await repository.createQueryBuilder('customer')
          .addSelect(profileSelections)
          .where('customer.id = :customerId', { customerId })
          .setLock('pessimistic_write')
          .getOne();
        if (!locked || locked.status !== 'ACTIVE' || !locked.emailVerifiedAt) throw accountProfileError.unauthenticated();
        if (locked.profileRevision !== dto.expectedRevision) throw accountProfileError.changed();
        if (locked.profileRevision >= 0xffffffff) throw accountProfileError.unavailable();
        locked.fullName = dto.fullName;
        locked.displayName = dto.displayName;
        locked.username = dto.username;
        locked.secondaryEmail = dto.secondaryEmail;
        locked.phone = dto.phone;
        locked.profileCountryCode = dto.location?.countryCode ?? null;
        locked.profileRegionCode = dto.location?.regionCode ?? null;
        locked.profilePostalCode = dto.location?.postalCode ?? null;
        locked.profileRevision += 1;
        return repository.save(locked);
      });
      this.record('PROFILE_UPDATE', 'SUCCESS');
      return this.toData(customer);
    } catch (error: unknown) {
      if (error instanceof AccountProfileHttpException) {
        this.record('PROFILE_UPDATE', error.code === 'PROFILE_CHANGED' ? 'REJECTED' : 'FAILED');
        throw error;
      }
      this.record('PROFILE_UPDATE', 'FAILED');
      throw accountProfileError.unavailable();
    }
  }

  private async resolveCustomerId(token: string | null): Promise<string> {
    try {
      return await this.sessions.resolveCustomerId(token);
    } catch (error: unknown) {
      if (error instanceof AuthHttpException && error.code === 'UNAUTHENTICATED') throw accountProfileError.unauthenticated();
      throw accountProfileError.unavailable();
    }
  }

  private toData(customer: CustomerEntity): AccountProfileData {
    const location = customer.profileCountryCode && customer.profileRegionCode && customer.profilePostalCode
      ? { countryCode: customer.profileCountryCode, regionCode: customer.profileRegionCode, postalCode: customer.profilePostalCode }
      : null;
    return {
      profile: {
        id: customer.id,
        revision: customer.profileRevision,
        fullName: customer.fullName,
        displayName: customer.displayName,
        username: customer.username,
        email: customer.email,
        secondaryEmail: customer.secondaryEmail,
        phone: customer.phone,
        location,
        avatarUrl: customer.avatarUrl,
      },
      locationOptions,
    };
  }

  private record(event: 'PROFILE_READ' | 'PROFILE_UPDATE', outcome: 'SUCCESS' | 'REJECTED' | 'FAILED'): void {
    this.logger.log(JSON.stringify({ event, outcome }));
  }
}
