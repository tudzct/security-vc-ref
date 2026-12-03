import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../auth/entities/customer.entity';
import { AccountProfileError, profileValidationError } from './account-profile-error';
import { UpdateAccountProfileDto } from './dto/update-account-profile.dto';

const MAX_PROFILE_REVISION = 4294967295;
const REQUIRED_UPDATE_KEYS = [
  'expectedRevision',
  'fullName',
  'displayName',
  'username',
  'secondaryEmail',
  'phone',
  'location',
] as const;

export interface AccountProfileResponse {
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
  locationOptions: Array<{
    code: string;
    name: string;
    regions: Array<{ code: string; name: string }>;
  }>;
}

@Injectable()
export class AccountProfileService {
  constructor(@InjectRepository(Customer) private readonly customers: Repository<Customer>) {}

  async get(customerId: string): Promise<{ message: string; data: AccountProfileResponse }> {
    try {
      const customer = await this.findProfile(customerId);
      if (!customer || customer.status !== 'ACTIVE' || !(customer.emailVerifiedAt instanceof Date)) {
        throw new AccountProfileError(401, 'You must sign in to continue.');
      }
      return { message: 'Profile retrieved.', data: this.toResponse(customer) };
    } catch (error) {
      if (error instanceof AccountProfileError) throw error;
      throw new AccountProfileError(503, 'Your profile is temporarily unavailable. Please try again later.');
    }
  }

  async update(
    customerId: string,
    dto: UpdateAccountProfileDto,
    body: unknown,
  ): Promise<{ message: string; data: AccountProfileResponse }> {
    try {
      this.requireCompleteBody(dto, body);
      const location = dto.location ?? null;
      const expectedRevision = dto.expectedRevision;
      if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0 || expectedRevision > MAX_PROFILE_REVISION) {
        throw profileValidationError();
      }
      const result = await this.customers
        .createQueryBuilder()
        .update(Customer)
        .set({
          fullName: dto.fullName.trim(),
          displayName: dto.displayName?.trim() || null,
          username: dto.username ?? null,
          secondaryEmail: dto.secondaryEmail?.trim().toLowerCase() || null,
          phone: dto.phone ?? null,
          countryCode: location?.countryCode ?? null,
          regionCode: location?.regionCode ?? null,
          postalCode: location?.postalCode ?? null,
          profileRevision: () => 'profile_revision + 1',
        })
        .where('id = :customerId AND profile_revision = :expectedRevision AND profile_revision < :maxRevision', {
          customerId,
          expectedRevision,
          maxRevision: MAX_PROFILE_REVISION,
        })
        .execute();

      if (result.affected !== 1) {
        const current = await this.findProfile(customerId);
        if (!current || current.status !== 'ACTIVE' || !(current.emailVerifiedAt instanceof Date)) {
          throw new AccountProfileError(401, 'You must sign in to continue.');
        }
        if (current.profileRevision >= MAX_PROFILE_REVISION) {
          throw new AccountProfileError(500, 'Unable to complete your request. Please try again later.');
        }
        throw new AccountProfileError(409, 'Your profile changed elsewhere. Reload it before saving again.');
      }

      const updated = await this.findProfile(customerId);
      if (!updated || updated.status !== 'ACTIVE' || !(updated.emailVerifiedAt instanceof Date)) {
        throw new AccountProfileError(401, 'You must sign in to continue.');
      }
      return { message: 'Profile updated.', data: this.toResponse(updated) };
    } catch (error) {
      if (error instanceof AccountProfileError) throw error;
      throw new AccountProfileError(503, 'Your profile is temporarily unavailable. Please try again later.');
    }
  }

  private requireCompleteBody(dto: UpdateAccountProfileDto, body: unknown): void {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) throw profileValidationError();
    const record = body as Record<string, unknown>;
    if (REQUIRED_UPDATE_KEYS.some((key) => !Object.prototype.hasOwnProperty.call(record, key))) {
      throw profileValidationError();
    }
    if (
      typeof dto.fullName !== 'string' ||
      Array.from(dto.fullName.trim()).length < 2 ||
      Array.from(dto.fullName.trim()).length > 100
    ) {
      throw profileValidationError();
    }
  }

  private async findProfile(customerId: string): Promise<Customer | null> {
    return this.customers
      .createQueryBuilder('customer')
      .select([
        'customer.id',
        'customer.fullName',
        'customer.email',
        'customer.status',
        'customer.emailVerifiedAt',
        'customer.profileRevision',
        'customer.displayName',
        'customer.username',
        'customer.secondaryEmail',
        'customer.phone',
        'customer.countryCode',
        'customer.regionCode',
        'customer.postalCode',
      ])
      .where('customer.id = :customerId', { customerId })
      .getOne();
  }

  private toResponse(customer: Customer): { profile: AccountProfileResponse['profile']; locationOptions: AccountProfileResponse['locationOptions'] } {
    const hasLocation = customer.countryCode !== null && customer.regionCode !== null && customer.postalCode !== null;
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
        location: hasLocation
          ? { countryCode: customer.countryCode as string, regionCode: customer.regionCode as string, postalCode: customer.postalCode as string }
          : null,
        avatarUrl: null,
      },
      locationOptions: [{
        code: 'US',
        name: 'United States',
        regions: [{ code: 'CA', name: 'California' }],
      }],
    };
  }
}
