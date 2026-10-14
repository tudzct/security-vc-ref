import { Goal } from '../modules/goals/goal.entity';
import { CreateGoals1791728800000 } from './migrations/1791728800000-create-goals';
import { Bill } from '../modules/bills/bill.entity';
import { CreateBills1791724600000 } from './migrations/1791724600000-create-bills';
import { AddAccountFullNumber1791694376271 } from './migrations/1791694376271-add-account-full-number';
import { AddAccountDisplayMetadata1791693772792 } from './migrations/1791693772792-add-account-display-metadata';
import { AddTransactionCreationStorage1791664525181 } from './migrations/1791664525181-add-transaction-creation-storage';
import { Category } from '../modules/categories/category.entity';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { validateEnvironment } from '../config/environment.validation';
import { User } from '../modules/users/user.entity';
import { CreateUsers1791657162000 } from './migrations/1791657162000-create-users';
import { Account } from '../modules/accounts/account.entity';
import { Transaction } from '../modules/transactions/transaction.entity';
import { CreateTransactionListStorage1791662332988 } from './migrations/1791662332988-create-transaction-list-storage';

export function createDataSource(): DataSource {
  validateEnvironment(process.env);
  return new DataSource({
    type: 'mysql', host: process.env.DB_HOST, port: Number(process.env.DB_PORT ?? '3306'),
    username: process.env.DB_USERNAME, password: process.env.DB_PASSWORD, database: process.env.DB_DATABASE,
    entities: [User, Account, Transaction, Category, Bill, Goal], migrations: [CreateUsers1791657162000, CreateTransactionListStorage1791662332988, AddTransactionCreationStorage1791664525181, AddAccountDisplayMetadata1791693772792, AddAccountFullNumber1791694376271, CreateBills1791724600000, CreateGoals1791728800000], synchronize: false, logging: false, timezone: 'Z',
  });
}
