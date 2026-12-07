import { HttpException, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { CustomerSavedAddressEntity, type SavedAddressType } from './entities/customer-saved-address.entity';
import type { SaveAddressDto, SavedAddressValueDto } from './dto/saved-address.dto';

type AddressView = Omit<SavedAddressValueDto, 'company'> & { company: string | null };
type SlotView = { revision: number; address: AddressView | null };
type SavedAddressesView = { billing: SlotView; shipping: SlotView };

const MAX_REVISION = 4_294_967_295;
const LOCATION_ERROR = 'This location is outside the supported address area.';

@Injectable()
export class SavedAddressService {
  constructor(private readonly dataSource: DataSource, private readonly authService: AuthService) {}

  async getAddresses(request: Request, response: Response): Promise<{ message: string; data: SavedAddressesView }> {
    const customer = await this.authService.getAuthenticatedCustomer(request, response);
    try {
      const rows = await this.dataSource.getRepository(CustomerSavedAddressEntity).find({ where: { customerId: customer.id } });
      return { message: 'Saved addresses retrieved.', data: this.toSlots(rows) };
    } catch {
      throw this.unavailable();
    }
  }

  async saveAddress(type: SavedAddressType, input: SaveAddressDto, request: Request, response: Response): Promise<{ message: string; data: { type: SavedAddressType; revision: number; address: AddressView } }> {
    const authenticated = await this.authService.getAuthenticatedCustomer(request, response);
    this.assertSupportedLocation(input.address);
    try {
      return await this.dataSource.transaction(async (manager) => {
        const customer = await manager.createQueryBuilder(CustomerEntity, 'customer')
          .setLock('pessimistic_write').where('customer.id = :id', { id: authenticated.id }).getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw this.unauthenticated();

        const repository = manager.getRepository(CustomerSavedAddressEntity);
        const existing = await repository.createQueryBuilder('address')
          .setLock('pessimistic_write')
          .where('address.customer_id = :customerId AND address.address_type = :type', { customerId: customer.id, type })
          .getOne();
        const currentRevision = existing?.revision ?? 0;
        if (input.expectedRevision !== currentRevision) throw new HttpException({ code: 'ADDRESS_CHANGED', message: 'This address changed elsewhere. Reload it before saving again.' }, 409);
        if (currentRevision >= MAX_REVISION) throw new HttpException({ code: 'INTERNAL_ERROR', message: 'Unable to complete your request. Please try again later.' }, 500);

        const next = existing ?? repository.create({ id: randomUUID(), customerId: customer.id, type });
        next.revision = currentRevision + 1;
        next.firstName = input.address.firstName;
        next.lastName = input.address.lastName;
        next.company = input.address.company;
        next.addressLine = input.address.addressLine;
        next.countryCode = input.address.countryCode;
        next.regionCode = input.address.regionCode;
        next.cityCode = input.address.cityCode;
        next.postalCode = input.address.postalCode;
        next.email = input.address.email;
        next.phone = input.address.phone;
        await repository.save(next);
        return { message: type === 'billing' ? 'Billing address saved.' : 'Shipping address saved.', data: { type, revision: next.revision, address: this.toAddress(next) } };
      });
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw this.unavailable();
    }
  }

  private toSlots(rows: CustomerSavedAddressEntity[]): SavedAddressesView {
    const billing = rows.find((row) => row.type === 'billing');
    const shipping = rows.find((row) => row.type === 'shipping');
    return { billing: this.toSlot(billing), shipping: this.toSlot(shipping) };
  }

  private toSlot(row: CustomerSavedAddressEntity | undefined): SlotView {
    return row ? { revision: row.revision, address: this.toAddress(row) } : { revision: 0, address: null };
  }

  private toAddress(row: CustomerSavedAddressEntity): AddressView {
    return { firstName: row.firstName, lastName: row.lastName, company: row.company, addressLine: row.addressLine, countryCode: row.countryCode, regionCode: row.regionCode, cityCode: row.cityCode, postalCode: row.postalCode, email: row.email, phone: row.phone };
  }

  private assertSupportedLocation(address: SavedAddressValueDto): void {
    if (address.countryCode !== 'US' || address.regionCode !== 'CA' || !['SAN_FRANCISCO', 'LOS_ANGELES'].includes(address.cityCode)) throw new HttpException({ code: 'LOCATION_UNSUPPORTED', message: LOCATION_ERROR }, 422);
  }

  private unauthenticated(): HttpException { return new HttpException({ code: 'UNAUTHENTICATED', message: 'You must sign in to continue.' }, 401); }
  private unavailable(): HttpException { return new HttpException({ code: 'SAVED_ADDRESS_UNAVAILABLE', message: 'Saved addresses are temporarily unavailable. Please try again later.' }, 503); }
}
