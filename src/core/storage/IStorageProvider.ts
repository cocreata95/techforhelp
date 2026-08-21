import { DBData, Transaction, FinancialGoal, Account, Settings } from '../types';

export interface IStorageProvider {
  // Database Lifecycle
  init(): DBData;
  load(): DBData;
  save(data: DBData): void;

  // Transactions
  getTransactions(): Transaction[];
  addTransaction(tx: Omit<Transaction, 'id'>): Transaction;
  addTransactions(txs: Omit<Transaction, 'id'>[]): Transaction[];
  deleteTransaction(id: string): boolean;

  // Financial Goals
  getGoals(): FinancialGoal[];
  saveGoal(goal: Omit<FinancialGoal, 'id'> & { id?: string }): FinancialGoal;
  deleteGoal(id: string): boolean;

  // Accounts
  getAccounts(): Account[];
  saveAccount(account: Omit<Account, 'id'> & { id?: string }): Account;
  deleteAccount(id: string): boolean;

  // Settings
  getSettings(): Settings;
  saveSettings(settings: Settings): Settings;
}
