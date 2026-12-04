import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import { SavedAddress } from './entities/saved-address.entity';
import { SavedAddressError, savedAddressValidationError } from './saved-address-error';
import { SavedAddressFieldsDto, SaveAddressRequestDto } from './dto/saved-address.dto';

const MAX_REVISION = 4_294_967_295;
const ADDRESS_KEYS = ['firstName', 'lastName', 'company', 'addressLine', 'countryCode', 'regionCode', 'cityCode', 'postalCode', 'email', 'phone'];

type AddressFields = {
  firstName: string; lastName: string; company: string | null; addressLine: string;
  countryCode: string; regionCode: string; cityCode: string; postalCode: string; email: string; phone: string;
};

type AddressSlot = { revision: number; address: AddressFields | null };
type SlotType = 'billing' | 'shipping';

function normalizedAddress(dto: SavedAddressFieldsDto): AddressFields {
  const firstName = dto.firstName.trim();
  const lastName = dto.lastName.trim();
  const company = dto.company === null ? null : dto.company.trim() || null;
  const addressLine = dto.addressLine.trim();
  const countryCode = dto.countryCode;
  const regionCode = dto.regionCode;
  const cityCode = dto.cityCode;
  const postalCode = dto.postalCode.trim();
  const email = dto.email.trim().toLowerCase();
  const phone = dto.phone.trim();
  const charCount = (value: string) => Array.from(value).length;

  if (charCount(firstName) < 1 || charCount(firstName) > 100 || charCount(lastName) < 1 || charCount(lastName) > 100 ||
      (company !== null && (charCount(company) < 1 || charCount(company) > 100)) ||
      charCount(addressLine) < 1 || charCount(addressLine) > 200 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+[1-9][0-9]{7,14}$/.test(phone) || !/^[0-9]{5}$/.test(postalCode)) {
    throw savedAddressValidationError();
  }

  const supported = countryCode === 'US' && regionCode === 'CA' && ['SAN_FRANCISCO', 'LOS_ANGELES'].includes(cityCode);
  if (!supported) throw new SavedAddressError(422, 'This location is outside the supported address area.');

  return { firstName, lastName, company, addressLine, countryCode, regionCode, cityCode, postalCode, email, phone };
}

function toResponse(row: SavedAddress): AddressFields {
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

function isDuplicate(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ER_DUP_ENTRY';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Injectable()
export class SavedAddressService {
  constructor(@InjectRepository(SavedAddress) private readonly addresses: Repository<SavedAddress>) {}

  async get(customerId: string): Promise<{ message: string; data: { billing: AddressSlot; shipping: AddressSlot } }> {
    try {
      const rows = await this.addresses.createQueryBuilder('address')
        .addSelect(['address.email', 'address.phone'])
        .where('address.customer_id = :customerId', { customerId })
        .getMany();
      const byType = new Map(rows.map((row) => [row.type, row]));
      const billing = byType.get('billing');
      const shipping = byType.get('shipping');
      return {
        message: 'Saved addresses retrieved.',
        data: {
          billing: billing ? { revision: billing.revision, address: toResponse(billing) } : { revision: 0, address: null },
          shipping: shipping ? { revision: shipping.revision, address: toResponse(shipping) } : { revision: 0, address: null },
        },
      };
    } catch (error) {
      if (error instanceof SavedAddressError) throw error;
      throw new SavedAddressError(503, 'Saved addresses are temporarily unavailable. Please try again later.');
    }
  }

  async save(customerId: string, typeValue: string, dto: SaveAddressRequestDto, rawBody: unknown): Promise<{ message: string; data: { type: SlotType; revision: number; address: AddressFields } }> {
    if (typeValue !== 'billing' && typeValue !== 'shipping') throw savedAddressValidationError();
    const type: SlotType = typeValue;
    this.requireCompleteBody(dto, rawBody);
    const address = normalizedAddress(dto.address);
    if (!Number.isSafeInteger(dto.expectedRevision) || dto.expectedRevision < 0 || dto.expectedRevision > MAX_REVISION) {
      throw savedAddressValidationError();
    }

    try {
      const updated = await this.addresses.createQueryBuilder()
        .update(SavedAddress)
        .set({
          ...address,
          revision: () => '`revision` + 1',
        })
        .where('customer_id = :customerId AND `type` = :type AND revision = :expectedRevision AND revision < :maxRevision', {
          customerId, type, expectedRevision: dto.expectedRevision, maxRevision: MAX_REVISION,
        })
        .execute();

      let revision: number;
      if (updated.affected === 1) {
        revision = dto.expectedRevision + 1;
      } else {
        const current = await this.findSlot(customerId, type);
        if (current) {
          if (current.revision >= MAX_REVISION) throw new SavedAddressError(500, 'Unable to complete your request. Please try again later.');
          throw new SavedAddressError(409, 'This address changed elsewhere. Reload it before saving again.');
        }
        if (dto.expectedRevision !== 0) throw new SavedAddressError(409, 'This address changed elsewhere. Reload it before saving again.');
        try {
          await this.addresses.insert({ id: randomUUID(), customerId, type, revision: 1, ...address });
          revision = 1;
        } catch (error) {
          if (isDuplicate(error)) throw new SavedAddressError(409, 'This address changed elsewhere. Reload it before saving again.');
          throw error;
        }
      }

      return {
        message: type === 'billing' ? 'Billing address saved.' : 'Shipping address saved.',
        data: { type, revision, address },
      };
    } catch (error) {
      if (error instanceof SavedAddressError) throw error;
      if (isDuplicate(error)) throw new SavedAddressError(409, 'This address changed elsewhere. Reload it before saving again.');
      throw new SavedAddressError(503, 'Saved addresses are temporarily unavailable. Please try again later.');
    }
  }

  private async findSlot(customerId: string, type: SlotType): Promise<SavedAddress | null> {
    return this.addresses.createQueryBuilder('address')
      .addSelect(['address.email', 'address.phone'])
      .where('address.customer_id = :customerId AND address.type = :type', { customerId, type })
      .getOne();
  }

  private requireCompleteBody(dto: SaveAddressRequestDto, rawBody: unknown): void {
    if (!isRecord(rawBody) || Object.keys(rawBody).sort().join(',') !== 'address,expectedRevision' ||
        !isRecord(rawBody.address) || Object.keys(rawBody.address).sort().join(',') !== [...ADDRESS_KEYS].sort().join(',') ||
        typeof dto.address !== 'object' || dto.address === null) {
      throw savedAddressValidationError();
    }
  }
}
