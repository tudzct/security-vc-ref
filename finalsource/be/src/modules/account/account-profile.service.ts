import { HttpException, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { DataSource } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { CustomerProfileEntity } from '../auth/entities/customer-profile.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';

type Location = { countryCode: string; regionCode: string; postalCode: string };
type LocationOption = { code: string; name: string; regions: { code: string; name: string }[] };
type ProfileData = {
  profile: {
    id: string;
    revision: number;
    fullName: string;
    displayName: string | null;
    username: string | null;
    email: string;
    secondaryEmail: string | null;
    phone: string | null;
    location: Location | null;
    avatarUrl: null;
  };
  locationOptions: LocationOption[];
};

const LOCATION_OPTIONS: LocationOption[] = [{ code: 'US', name: 'United States', regions: [{ code: 'CA', name: 'California' }] }];
const MAX_REVISION = 4_294_967_295;

@Injectable()
export class AccountProfileService {
  constructor(private readonly dataSource: DataSource, private readonly authService: AuthService) {}

  async getProfile(request: Request, response: Response): Promise<{ message: string; data: ProfileData }> {
    const customer = await this.authService.getAuthenticatedCustomer(request, response);
    try {
      const profile = await this.dataSource.getRepository(CustomerProfileEntity).findOne({ where: { id: customer.id } });
      return { message: 'Profile retrieved.', data: this.toProfileData(customer, profile) };
    } catch {
      throw this.profileUnavailable();
    }
  }

  async updateProfile(input: UpdateProfileDto, request: Request, response: Response): Promise<{ message: string; data: ProfileData }> {
    const authenticated = await this.authService.getAuthenticatedCustomer(request, response);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const customer = await manager.createQueryBuilder(CustomerEntity, 'customer')
          .setLock('pessimistic_write')
          .where('customer.id = :id', { id: authenticated.id })
          .getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw this.unauthenticated();

        const profile = await manager.createQueryBuilder(CustomerProfileEntity, 'profile')
          .setLock('pessimistic_write')
          .where('profile.id = :id', { id: customer.id })
          .getOne();
        const currentRevision = profile?.revision ?? 0;
        if (input.expectedRevision !== currentRevision) throw new HttpException({ code: 'PROFILE_CHANGED', message: 'Your profile changed elsewhere. Reload it before saving again.' }, 409);
        if (currentRevision >= MAX_REVISION) throw new HttpException({ code: 'INTERNAL_ERROR', message: 'Unable to complete your request. Please try again later.' }, 500);

        customer.fullName = input.fullName;
        await manager.save(customer);
        const nextProfile = profile ?? manager.create(CustomerProfileEntity, { id: customer.id });
        nextProfile.revision = currentRevision + 1;
        nextProfile.displayName = input.displayName;
        nextProfile.username = input.username;
        nextProfile.secondaryEmail = input.secondaryEmail;
        nextProfile.phone = input.phone;
        nextProfile.locationCountryCode = input.location?.countryCode ?? null;
        nextProfile.locationRegionCode = input.location?.regionCode ?? null;
        nextProfile.locationPostalCode = input.location?.postalCode ?? null;
        await manager.save(nextProfile);
        return { message: 'Profile updated.', data: this.toProfileData(customer, nextProfile) };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.profileUnavailable();
    }
  }

  private toProfileData(customer: CustomerEntity, profile: CustomerProfileEntity | null): ProfileData {
    const location = profile?.locationCountryCode && profile.locationRegionCode && profile.locationPostalCode
      ? { countryCode: profile.locationCountryCode, regionCode: profile.locationRegionCode, postalCode: profile.locationPostalCode }
      : null;
    return {
      profile: {
        id: customer.id,
        revision: profile?.revision ?? 0,
        fullName: customer.fullName,
        displayName: profile?.displayName ?? null,
        username: profile?.username ?? null,
        email: customer.email,
        secondaryEmail: profile?.secondaryEmail ?? null,
        phone: profile?.phone ?? null,
        location,
        avatarUrl: null,
      },
      locationOptions: LOCATION_OPTIONS,
    };
  }

  private unauthenticated(): HttpException {
    return new HttpException({ code: 'UNAUTHENTICATED', message: 'You must sign in to continue.' }, 401);
  }

  private profileUnavailable(): HttpException {
    return new HttpException({ code: 'PROFILE_UNAVAILABLE', message: 'Your profile is temporarily unavailable. Please try again later.' }, 503);
  }
}
