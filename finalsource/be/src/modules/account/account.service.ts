import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountError } from './account-error';
import { UpdateProfileDto } from './dto/update-profile.dto';

export interface ProfilePayload {
  profile: {
    id: string;
    revision: number;
    fullName: string;
    displayName: string | null;
    username: string | null;
    email: string;
    secondaryEmail: string | null;
    phone: string | null;
    location: { countryCode: string; regionCode: string; postalCode: string } | null;
    avatarUrl: string | null;
  };
  locationOptions: Array<{ code: string; name: string; regions: Array<{ code: string; name: string }> }>;
}

const locationOptions = [{ code: 'US', name: 'United States', regions: [{ code: 'CA', name: 'California' }] }];

@Injectable()
export class AccountService {
  private readonly sessionHmacSecret: string;

  constructor(private readonly dataSource: DataSource, config: ConfigService) {
    this.sessionHmacSecret = config.getOrThrow<string>('app.sessionHmacSecret');
  }

  async getProfile(credential: string | undefined): Promise<{ message: string; data: ProfilePayload }> {
    try {
      const customer = await this.authenticatedCustomer(this.dataSource.manager, credential, false);
      return { message: 'Profile retrieved.', data: this.payload(customer) };
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  async updateProfile(credential: string | undefined, input: UpdateProfileDto): Promise<{ message: string; data: ProfilePayload }> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customer = await this.authenticatedCustomer(manager, credential, true);
        if (customer.profileRevision !== input.expectedRevision) {
          throw new AccountError(HttpStatus.CONFLICT, 'PROFILE_CHANGED', 'Your profile changed elsewhere. Reload it before saving again.');
        }
        customer.fullName = input.fullName;
        customer.displayName = input.displayName;
        customer.username = input.username;
        customer.secondaryEmail = input.secondaryEmail;
        customer.phone = input.phone;
        customer.profileCountryCode = input.location?.countryCode ?? null;
        customer.profileRegionCode = input.location?.regionCode ?? null;
        customer.profilePostalCode = input.location?.postalCode ?? null;
        customer.profileRevision += 1;
        const saved = await manager.getRepository(CustomerEntity).save(customer);
        return { message: 'Profile updated.', data: this.payload(saved) };
      });
    } catch (error: unknown) {
      throw this.mapFailure(error);
    }
  }

  private async authenticatedCustomer(manager: EntityManager, credential: string | undefined, lock: boolean): Promise<CustomerEntity> {
    if (!credential) throw this.unauthenticated();
    const session = await manager.getRepository(BrowserSessionEntity).createQueryBuilder('session')
      .where('session.tokenDigest = :digest', { digest: this.sessionDigest(credential) })
      .andWhere('session.expiresAt > CURRENT_TIMESTAMP(3)')
      .getOne();
    if (!session) throw this.unauthenticated();
    const query = manager.getRepository(CustomerEntity).createQueryBuilder('customer').where('customer.id = :id', { id: session.customerId });
    if (lock) query.setLock('pessimistic_write');
    const customer = await query.getOne();
    if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw this.unauthenticated();
    return customer;
  }

  private payload(customer: CustomerEntity): ProfilePayload {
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
        avatarUrl: null,
      },
      locationOptions,
    };
  }

  private sessionDigest(credential: string): Buffer {
    return createHmac('sha256', this.sessionHmacSecret).update(credential).digest();
  }

  private unauthenticated(): AccountError {
    return new AccountError(HttpStatus.UNAUTHORIZED, 'UNAUTHENTICATED', 'You must sign in to continue.');
  }

  private mapFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) {
      return new AccountError(HttpStatus.SERVICE_UNAVAILABLE, 'PROFILE_UNAVAILABLE', 'Your profile is temporarily unavailable. Please try again later.');
    }
    return new AccountError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }
}
