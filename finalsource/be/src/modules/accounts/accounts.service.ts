import { ConflictException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from '../transactions/entities/account.entity';
import { AccountListResponseDto } from './dto/account-list-response.dto';
import { AccountNumberCryptoService } from './account-number-crypto.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateAccountResponseDto } from './dto/create-account-response.dto';

const safeSystemError = 'A system error has occurred, please try again later.';
const safeCreateSystemError = 'Unable to add account at this time. Please try again later.';
const duplicateMessage = 'This account already exists in your list.';

function serializeBalance(value: string): number {
  const result = Number(value);
  // Numeric JSON is the UC contract. Reject precision loss rather than round it silently.
  const exact = value.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  if (!Number.isFinite(result) || result < 0 || String(result) !== (exact || '0')) {
    throw new InternalServerErrorException(safeSystemError);
  }
  return result;
}

@Injectable()
export class AccountsService {
  private readonly logger = new Logger(AccountsService.name);

  constructor(
    @InjectRepository(Account) private readonly accounts: Repository<Account>,
    private readonly accountNumbers: AccountNumberCryptoService,
  ) {}

  async list(userId: number): Promise<AccountListResponseDto> {
    try {
      const accounts = await this.accounts.find({
        where: { userId },
        select: { id: true, bankName: true, accountType: true, branchName: true, accountNumberLast4: true, balance: true },
        order: { id: 'ASC' },
      });
      return {
        user_id: userId,
        accounts: accounts.map((account) => ({
          id: account.id,
          bank_name: account.bankName,
          account_type: account.accountType,
          branch_name: account.branchName,
          account_number_last_4: account.accountNumberLast4,
          balance: serializeBalance(account.balance),
        })),
      };
    } catch {
      throw new InternalServerErrorException(safeSystemError);
    }
  }

  async create(userId: number, input: CreateAccountDto): Promise<CreateAccountResponseDto> {
    const protectedNumber = this.accountNumbers.protect(input.account_number_full);
    try {
      const duplicate = await this.accounts
        .createQueryBuilder('account')
        .select('account.id')
        .where('account.user_id = :userId', { userId })
        .andWhere('account.account_number_lookup_hash = :lookupHash', { lookupHash: protectedNumber.lookupHash })
        .getOne();
      if (duplicate) {
        this.logger.warn('Account creation rejected because the owner already linked this account');
        throw new ConflictException(duplicateMessage);
      }

      const entity = this.accounts.create({
        userId,
        bankName: input.bank_name,
        accountType: input.account_type,
        branchName: input.branch_name ?? '',
        accountNumberLast4: protectedNumber.last4,
        balance: input.balance.toFixed(4),
        accountNumberCiphertext: protectedNumber.ciphertext,
        accountNumberIv: protectedNumber.iv,
        accountNumberAuthTag: protectedNumber.authTag,
        accountNumberKeyVersion: protectedNumber.keyVersion,
        accountNumberLookupHash: protectedNumber.lookupHash,
      });
      const saved = await this.accounts.save(entity);
      this.logger.log('Account created for authenticated owner');
      return {
        account: {
          id: saved.id,
          user_id: userId,
          bank_name: saved.bankName,
          account_type: saved.accountType,
          branch_name: saved.branchName,
          account_number_last_4: saved.accountNumberLast4,
          balance: serializeBalance(saved.balance),
        },
      };
    } catch (error: unknown) {
      if (error instanceof ConflictException || isDuplicateEntry(error)) throw new ConflictException(duplicateMessage);
      this.logger.error('Account creation failed');
      throw new InternalServerErrorException(safeCreateSystemError);
    } finally {
      protectedNumber.ciphertext.fill(0);
      protectedNumber.iv.fill(0);
      protectedNumber.authTag.fill(0);
      protectedNumber.lookupHash.fill(0);
    }
  }
}

function isDuplicateEntry(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  return ('errno' in error && error.errno === 1062) || ('code' in error && error.code === 'ER_DUP_ENTRY');
}
