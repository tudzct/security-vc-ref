import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { DataSource, Repository } from 'typeorm';
import { AuthHttpException } from '../auth/auth-error';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { SessionAuthService } from '../auth/session-auth.service';
import { accountAddressError, AccountAddressHttpException } from './account-address-error';
import { SaveAccountAddressDto, SavedAddressDto } from './dto/save-account-address.dto';
import { AccountAddressEntity, type AccountAddressType } from './entities/account-address.entity';

const addressSelections = ['address.firstName', 'address.lastName', 'address.company', 'address.addressLine', 'address.countryCode', 'address.regionCode', 'address.cityCode', 'address.postalCode', 'address.email', 'address.phone'];
export interface SavedAddressSlot { readonly revision: number; readonly address: SavedAddressDto | null }
export interface SavedAddressesData { readonly billing: SavedAddressSlot; readonly shipping: SavedAddressSlot }
export interface SavedAddressResult { readonly type: AccountAddressType; readonly revision: number; readonly address: SavedAddressDto }

@Injectable()
export class AccountAddressService {
  private readonly logger = new Logger('AccountAddressSecurityEvent');
  constructor(
    @InjectRepository(AccountAddressEntity) private readonly addresses: Repository<AccountAddressEntity>,
    private readonly dataSource: DataSource,
    private readonly sessions: SessionAuthService,
  ) {}

  async getAddresses(token: string | null): Promise<SavedAddressesData> {
    const customerId = await this.resolveCustomerId(token);
    try {
      const rows = await this.addresses.createQueryBuilder('address').addSelect(addressSelections)
        .where('address.customerId = :customerId', { customerId }).getMany();
      const billing = rows.find((row) => row.addressType === 'billing');
      const shipping = rows.find((row) => row.addressType === 'shipping');
      this.record('ADDRESS_READ', 'SUCCESS');
      return { billing: this.slot(billing), shipping: this.slot(shipping) };
    } catch (error: unknown) {
      if (error instanceof AccountAddressHttpException) throw error;
      this.record('ADDRESS_READ', 'FAILED');
      throw accountAddressError.unavailable();
    }
  }

  async saveAddress(token: string | null, type: AccountAddressType, dto: SaveAccountAddressDto): Promise<SavedAddressResult> {
    const customerId = await this.resolveCustomerId(token);
    this.assertSupportedLocation(dto.address);
    try {
      const saved = await this.dataSource.transaction(async (manager) => {
        const customer = await manager.getRepository(CustomerEntity).createQueryBuilder('customer')
          .where('customer.id = :customerId', { customerId }).setLock('pessimistic_write').getOne();
        if (!customer || customer.status !== 'ACTIVE' || !customer.emailVerifiedAt) throw accountAddressError.unauthenticated();
        const repository = manager.getRepository(AccountAddressEntity);
        let row = await repository.createQueryBuilder('address').addSelect(addressSelections)
          .where('address.customerId = :customerId AND address.addressType = :type', { customerId, type })
          .setLock('pessimistic_write').getOne();
        const revision = row?.revision ?? 0;
        if (revision !== dto.expectedRevision) throw accountAddressError.changed();
        if (revision >= 0xffffffff) throw accountAddressError.unavailable();
        row ??= repository.create({ id: randomUUID(), customerId, addressType: type, revision: 0 });
        Object.assign(row, dto.address, { revision: revision + 1 });
        return repository.save(row);
      });
      this.record('ADDRESS_SAVE', 'SUCCESS', type);
      return { type, revision: saved.revision, address: this.publicAddress(saved) };
    } catch (error: unknown) {
      if (error instanceof AccountAddressHttpException) {
        this.record('ADDRESS_SAVE', error.code === 'ADDRESS_CHANGED' ? 'REJECTED' : 'FAILED', type);
        throw error;
      }
      this.record('ADDRESS_SAVE', 'FAILED', type);
      throw accountAddressError.unavailable();
    }
  }

  private async resolveCustomerId(token: string | null): Promise<string> {
    try { return await this.sessions.resolveCustomerId(token); }
    catch (error: unknown) {
      if (error instanceof AuthHttpException && error.code === 'UNAUTHENTICATED') throw accountAddressError.unauthenticated();
      throw accountAddressError.unavailable();
    }
  }
  private assertSupportedLocation(address: SavedAddressDto): void {
    if (address.countryCode !== 'US' || address.regionCode !== 'CA' || !['SAN_FRANCISCO', 'LOS_ANGELES'].includes(address.cityCode)) throw accountAddressError.unsupportedLocation();
  }
  private slot(row: AccountAddressEntity | undefined): SavedAddressSlot { return row ? { revision: row.revision, address: this.publicAddress(row) } : { revision: 0, address: null }; }
  private publicAddress(row: AccountAddressEntity): SavedAddressDto { return { firstName: row.firstName, lastName: row.lastName, company: row.company, addressLine: row.addressLine, countryCode: row.countryCode, regionCode: row.regionCode, cityCode: row.cityCode, postalCode: row.postalCode, email: row.email, phone: row.phone }; }
  private record(event: 'ADDRESS_READ' | 'ADDRESS_SAVE', outcome: 'SUCCESS' | 'REJECTED' | 'FAILED', type?: AccountAddressType): void { this.logger.log(JSON.stringify({ event, outcome, ...(type ? { type } : {}) })); }
}
