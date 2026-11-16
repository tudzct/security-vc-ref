import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUID } from 'node:crypto';
import { DataSource, EntityManager, In, QueryFailedError } from 'typeorm';
import { BrowserSessionEntity } from '../auth/entities/browser-session.entity';
import { CustomerEntity } from '../auth/entities/customer.entity';
import { AccountError } from './account-error';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { SaveAddressDto, SavedAddressDto } from './dto/saved-address.dto';
import { CustomerSavedAddressEntity, type SavedAddressType } from './entities/customer-saved-address.entity';
import { OrderEntity } from '../checkout/entities/order.entity';
import { OrderItemEntity } from '../checkout/entities/order-item.entity';
import { OrderFulfillmentEntity, fulfillmentStages, type FulfillmentStage } from '../checkout/entities/order-fulfillment.entity';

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

export interface SavedAddressValue {
  firstName: string;
  lastName: string;
  company: string | null;
  addressLine: string;
  countryCode: string;
  regionCode: string;
  cityCode: string;
  postalCode: string;
  email: string;
  phone: string;
}

export interface SavedAddressSlot { revision: number; address: SavedAddressValue | null }

export interface OrderHistoryPayload {
  items: Array<{
    id: string; orderNumber: string; orderStatus: 'PLACED'; fulfillmentStatus: FulfillmentStage;
    displayStatus: 'IN_PROGRESS' | 'COMPLETED'; placedAt: string; currency: 'USD'; total: number; itemCount: number;
  }>;
  page: number; pageSize: 12; totalItems: number; totalPages: number;
  displayTimeZone: 'America/Los_Angeles';
}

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

  async getAddresses(credential: string | undefined): Promise<{ message: string; data: { billing: SavedAddressSlot; shipping: SavedAddressSlot } }> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customer = await this.authenticatedCustomer(manager, credential, false);
        const rows = await manager.getRepository(CustomerSavedAddressEntity).find({ where: { customerId: customer.id } });
        const billing = rows.find((row) => row.addressType === 'billing');
        const shipping = rows.find((row) => row.addressType === 'shipping');
        return {
          message: 'Saved addresses retrieved.',
          data: { billing: this.addressSlot(billing), shipping: this.addressSlot(shipping) },
        };
      });
    } catch (error: unknown) {
      throw this.mapAddressFailure(error, false);
    }
  }

  async saveAddress(
    credential: string | undefined,
    type: SavedAddressType,
    input: SaveAddressDto,
  ): Promise<{ message: string; data: { type: SavedAddressType; revision: number; address: SavedAddressValue } }> {
    try {
      return await this.dataSource.transaction('READ COMMITTED', async (manager) => {
        const customer = await this.authenticatedCustomer(manager, credential, false);
        this.assertSupportedLocation(input.address);
        const repository = manager.getRepository(CustomerSavedAddressEntity);
        let row = await repository.createQueryBuilder('address')
          .where('address.customerId = :customerId', { customerId: customer.id })
          .andWhere('address.addressType = :type', { type })
          .setLock('pessimistic_write')
          .getOne();
        if (!row) {
          if (input.expectedRevision !== 0) throw this.addressChanged();
          row = repository.create({ id: randomUUID(), customerId: customer.id, addressType: type, revision: 1 });
        } else {
          if (row.revision !== input.expectedRevision) throw this.addressChanged();
          row.revision += 1;
        }
        this.applyAddress(row, input.address);
        const saved = await repository.save(row);
        return {
          message: type === 'billing' ? 'Billing address saved.' : 'Shipping address saved.',
          data: { type, revision: saved.revision, address: this.addressValue(saved) },
        };
      });
    } catch (error: unknown) {
      throw this.mapAddressFailure(error, input.expectedRevision === 0);
    }
  }

  async getOrderHistory(credential: string | undefined, page: number): Promise<{ message: string; data: OrderHistoryPayload }> {
    try {
      return await this.dataSource.transaction('REPEATABLE READ', async (manager) => {
        const customer = await this.authenticatedCustomer(manager, credential, false);
        const repository = manager.getRepository(OrderEntity);
        const totalItems = await repository.count({ where: { customerId: customer.id } });
        const rows = await repository.find({
          where: { customerId: customer.id }, order: { placedAt: 'DESC', id: 'DESC' },
          skip: (page - 1) * 12, take: 12,
        });
        const ids = rows.map((row) => row.id);
        const [orderItems, fulfillments] = ids.length === 0
          ? [[], []] as [OrderItemEntity[], OrderFulfillmentEntity[]]
          : await Promise.all([
            manager.getRepository(OrderItemEntity).find({ where: { orderId: In(ids) } }),
            manager.getRepository(OrderFulfillmentEntity).find({ where: { orderId: In(ids) } }),
          ]);
        const itemsByOrder = new Map<string, OrderItemEntity[]>();
        for (const item of orderItems) itemsByOrder.set(item.orderId, [...(itemsByOrder.get(item.orderId) ?? []), item]);
        const fulfillmentByOrder = new Map(fulfillments.map((entry) => [entry.orderId, entry]));
        const items = rows.map((order) => {
          const fulfillment = fulfillmentByOrder.get(order.id);
          const savedItems = itemsByOrder.get(order.id);
          const total = decimalToCents(order.totalAmount);
          const itemCount = savedItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
          if (!fulfillment || !fulfillmentStages.includes(fulfillment.status) || !Number.isSafeInteger(total) || total < 0 || itemCount < 1) {
            throw this.orderHistoryUnavailable();
          }
          return {
            id: order.id, orderNumber: order.orderNumber, orderStatus: order.status,
            fulfillmentStatus: fulfillment.status,
            displayStatus: fulfillment.status === 'DELIVERED' ? 'COMPLETED' as const : 'IN_PROGRESS' as const,
            placedAt: order.placedAt.toISOString(), currency: order.currency, total, itemCount,
          };
        });
        return {
          message: 'Order history retrieved.',
          data: { items, page, pageSize: 12, totalItems, totalPages: Math.ceil(totalItems / 12), displayTimeZone: 'America/Los_Angeles' },
        };
      });
    } catch (error: unknown) {
      if (error instanceof AccountError && ['UNAUTHENTICATED', 'ORDER_HISTORY_UNAVAILABLE'].includes(error.code)) throw error;
      if (error instanceof QueryFailedError) throw this.orderHistoryUnavailable();
      throw new AccountError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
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

  private addressSlot(row: CustomerSavedAddressEntity | undefined): SavedAddressSlot {
    return row ? { revision: row.revision, address: this.addressValue(row) } : { revision: 0, address: null };
  }

  private addressValue(row: CustomerSavedAddressEntity): SavedAddressValue {
    return {
      firstName: row.firstName,
      lastName: row.lastName,
      company: row.company,
      addressLine: row.addressLine,
      countryCode: row.countryCode,
      regionCode: row.regionCode,
      cityCode: row.cityCode,
      postalCode: row.postalCode,
      email: row.email,
      phone: row.phone,
    };
  }

  private applyAddress(row: CustomerSavedAddressEntity, value: SavedAddressDto): void {
    row.firstName = value.firstName;
    row.lastName = value.lastName;
    row.company = value.company;
    row.addressLine = value.addressLine;
    row.countryCode = value.countryCode;
    row.regionCode = value.regionCode;
    row.cityCode = value.cityCode;
    row.postalCode = value.postalCode;
    row.email = value.email;
    row.phone = value.phone;
  }

  private assertSupportedLocation(value: SavedAddressDto): void {
    const supportedCity = value.cityCode === 'SAN_FRANCISCO' || value.cityCode === 'LOS_ANGELES';
    if (value.countryCode !== 'US' || value.regionCode !== 'CA' || !supportedCity) {
      throw new AccountError(HttpStatus.UNPROCESSABLE_ENTITY, 'ADDRESS_LOCATION_UNSUPPORTED', 'This location is outside the supported address area.');
    }
  }

  private addressChanged(): AccountError {
    return new AccountError(HttpStatus.CONFLICT, 'ADDRESS_CHANGED', 'This address changed elsewhere. Reload it before saving again.');
  }

  private sessionDigest(credential: string): Buffer {
    return createHmac('sha256', this.sessionHmacSecret).update(credential).digest();
  }

  private unauthenticated(): AccountError {
    return new AccountError(HttpStatus.UNAUTHORIZED, 'UNAUTHENTICATED', 'You must sign in to continue.');
  }

  private orderHistoryUnavailable(): AccountError {
    return new AccountError(HttpStatus.SERVICE_UNAVAILABLE, 'ORDER_HISTORY_UNAVAILABLE', 'Order history is temporarily unavailable. Please try again later.');
  }

  private mapFailure(error: unknown): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) {
      return new AccountError(HttpStatus.SERVICE_UNAVAILABLE, 'PROFILE_UNAVAILABLE', 'Your profile is temporarily unavailable. Please try again later.');
    }
    return new AccountError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }

  private mapAddressFailure(error: unknown, attemptedCreation: boolean): HttpException {
    if (error instanceof HttpException) return error;
    if (error instanceof QueryFailedError) {
      if (attemptedCreation && this.isDuplicateEntry(error)) return this.addressChanged();
      return new AccountError(HttpStatus.SERVICE_UNAVAILABLE, 'ADDRESS_SERVICE_UNAVAILABLE', 'Saved addresses are temporarily unavailable. Please try again later.');
    }
    return new AccountError(HttpStatus.INTERNAL_SERVER_ERROR, 'INTERNAL_ERROR', 'Unable to complete your request. Please try again later.');
  }

  private isDuplicateEntry(error: QueryFailedError): boolean {
    const driverError = error.driverError as { code?: unknown; errno?: unknown } | undefined;
    return driverError?.code === 'ER_DUP_ENTRY' || driverError?.errno === 1062;
  }
}

function decimalToCents(value: string): number {
  if (!/^\d+(?:\.\d{1,4})?$/.test(value)) return Number.NaN;
  const [whole, fraction = ''] = value.split('.');
  const tenThousandths = Number(`${whole}${fraction.padEnd(4, '0')}`);
  if (!Number.isSafeInteger(tenThousandths) || tenThousandths % 100 !== 0) return Number.NaN;
  return tenThousandths / 100;
}
