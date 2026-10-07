import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from '../transactions/entities/account.entity';
import { AccountListResponseDto } from './dto/account-list-response.dto';

const safeSystemError = 'A system error has occurred, please try again later.';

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
  constructor(@InjectRepository(Account) private readonly accounts: Repository<Account>) {}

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
}
