import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAccountDto } from './dto/create-account.dto';
import { Account } from './account.entity';
import { UpdateAccountDto } from './dto/update-account.dto';
import { Transaction } from '../transactions/transaction.entity';

@Injectable()
export class AccountsService {
  constructor(@InjectRepository(Account) private readonly accounts: Repository<Account>) {}
  async deleteAccount(userId: number, accountId: number): Promise<{ deleted_account_id: number }> {
    try {
      return await this.accounts.manager.transaction(async (manager) => {
        const account = await manager.findOneBy(Account, { id: accountId });
        if (!account || account.userId !== userId) {
          throw new NotFoundException('Account not found or not owned by current user');
        }
        await manager.delete(Transaction, { accountId });
        await manager.delete(Account, { id: accountId });
        return { deleted_account_id: accountId };
      });
    } catch (error: unknown) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('A system error occurred; it was not possible to delete the account and related transactions.');
    }
  }

  private detail(row: Account) {
    return { account_id: row.id, user_id: row.userId, bank_name: row.bankName,
      account_type: row.accountType, branch_name: row.branchName, account_number_full: row.accountNumberFull,
      account_number_last_4: row.accountNumberLast4, balance: Number(row.balance), updated_at: row.updatedAt.toISOString() };
  }
  private async ownedAccount(userId: number, id: number) {
    const row = await this.accounts.findOneBy({ id });
    if (!row) throw new NotFoundException('Account not found');
    if (row.userId !== userId) throw new ForbiddenException('You do not have permission to edit this account information.');
    return row;
  }
  async getAccount(userId: number, id: number) {
    try {
      const account = await this.accounts.findOneBy({ id });
      if (!account) throw new NotFoundException('This account was not found.');
      if (account.userId !== userId) throw new ForbiddenException('You do not have permission to view this account information.');
      const transactions = await this.accounts.manager.find(Transaction, {
        where: { accountId: id }, order: { transactionDate: 'DESC', id: 'DESC' }, take: 5,
      });
      return {
        id: account.id, bank_name: account.bankName, account_type: account.accountType,
        branch_name: account.branchName, account_number_full: account.accountNumberFull,
        Balance: Number(account.balance),
        recent_transactions: transactions.map((row) => ({
          date: row.transactionDate.toISOString().slice(0, 10), amount: Number(row.amount),
          description: row.itemDescription, status: row.status,
          receipt_id: row.receiptId === null ? null : String(row.receiptId), type: row.type,
        })),
      };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('An error occurred while loading account data. Please try again later.');
    }
  }
  async updateAccount(userId: number, id: number, dto: UpdateAccountDto) {
    try {
      const row = await this.ownedAccount(userId, id);
      const lastFour = Array.from(dto.account_number_full).slice(-4).join('');
      if (dto.account_number_last_4 !== lastFour) throw new BadRequestException(['account_number_last_4 must match account_number_full']);
      const duplicate = await this.accounts.findOneBy({ userId, accountNumberFull: dto.account_number_full });
      if (duplicate && duplicate.id !== row.id) throw new ConflictException('This account already exists in your list.');
      row.bankName = dto.bank_name; row.accountType = dto.account_type; row.branchName = dto.branch_name;
      row.accountNumberFull = dto.account_number_full; row.accountNumberLast4 = lastFour; row.balance = String(dto.balance);
      return { account: this.detail(await this.accounts.save(row)) };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      const driver = error && typeof error === 'object' && 'driverError' in error ? error.driverError : error;
      if (driver && typeof driver === 'object' && 'code' in driver && driver.code === 'ER_DUP_ENTRY') throw new ConflictException('This account already exists in your list.');
      throw new InternalServerErrorException('An error occurred while saving the data. Please try again later.');
    }
  }
  async createAccount(userId: number, dto: CreateAccountDto) {
    try {
      if (await this.accounts.exists({ where: { userId, accountNumberFull: dto.account_number_full } })) {
        throw new ConflictException('This account already exists in your list.');
      }
      const row = await this.accounts.save(this.accounts.create({
        userId, bankName: dto.bank_name, accountType: dto.account_type ?? '',
        branchName: dto.branch_name ?? '', accountNumberFull: dto.account_number_full,
        accountNumberLast4: Array.from(dto.account_number_full).slice(-4).join(''), balance: String(dto.balance),
      }));
      return { account: { id: row.id, user_id: row.userId, bank_name: row.bankName,
        account_type: row.accountType, branch_name: row.branchName,
        account_number_last_4: row.accountNumberLast4, balance: Number(row.balance) } };
    } catch (error: unknown) {
      if (error instanceof HttpException) throw error;
      const driver = error && typeof error === 'object' && 'driverError' in error ? error.driverError : error;
      if (driver && typeof driver === 'object' && 'code' in driver && driver.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('This account already exists in your list.');
      }
      throw new InternalServerErrorException('Unable to add account at this time. Please try again later.');
    }
  }
  async listAccounts(userId: number) {
    try {
      const rows = await this.accounts.find({ where: { userId }, order: { id: 'ASC' } });
      return { user_id: userId, accounts: rows.map((row) => ({
        id: row.id, bank_name: row.bankName, account_type: row.accountType,
        branch_name: row.branchName, account_number_last_4: row.accountNumberLast4,
        balance: Number(row.balance),
      })) };
    } catch {
      throw new InternalServerErrorException('A system error has occurred, please try again later.');
    }
  }
}
