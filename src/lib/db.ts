import { getStorageProvider } from '../core/storage';
import { eventBus, FinancialEventType } from '../core/events';
import { Transaction, FinancialGoal, Account, Settings, DBData } from '../core/types';

// Re-export all domain types for full backward compatibility
export type { Transaction, FinancialGoal, Account, Settings, DBData };

const storage = getStorageProvider();

// 1. Database Lifecycle
export function initDB(): DBData {
  return storage.init();
}

export function saveDB(data: DBData): void {
  storage.save(data);
  eventBus.emit(FinancialEventType.ANALYTICS_INVALIDATED, { timestamp: Date.now() });
}

// 2. Transactions
export function getTransactions(): Transaction[] {
  return storage.getTransactions();
}

export function addTransaction(tx: Omit<Transaction, 'id'>): Transaction {
  const result = storage.addTransaction(tx);
  eventBus.emit(FinancialEventType.TRANSACTION_ADDED, { transaction: result });
  return result;
}

export function addTransactions(txs: Omit<Transaction, 'id'>[]): Transaction[] {
  const result = storage.addTransactions(txs);
  eventBus.emit(FinancialEventType.TRANSACTIONS_BATCH_ADDED, { transactions: result, count: result.length });
  return result;
}

export function deleteTransaction(id: string): boolean {
  const success = storage.deleteTransaction(id);
  if (success) {
    eventBus.emit(FinancialEventType.TRANSACTION_DELETED, { id });
  }
  return success;
}

// 3. Goals
export function getGoals(): FinancialGoal[] {
  return storage.getGoals();
}

export function saveGoal(goal: Omit<FinancialGoal, 'id'> & { id?: string }): FinancialGoal {
  const isUpdate = !!goal.id;
  const result = storage.saveGoal(goal);
  if (isUpdate) {
    eventBus.emit(FinancialEventType.GOAL_UPDATED, { goal: result });
  } else {
    eventBus.emit(FinancialEventType.GOAL_CREATED, { goal: result });
  }
  return result;
}

export function deleteGoal(id: string): boolean {
  const success = storage.deleteGoal(id);
  if (success) {
    eventBus.emit(FinancialEventType.GOAL_DELETED, { id });
  }
  return success;
}

// 4. Accounts
export function getAccounts(): Account[] {
  return storage.getAccounts();
}

export function saveAccount(account: Omit<Account, 'id'> & { id?: string }): Account {
  const result = storage.saveAccount(account);
  eventBus.emit(FinancialEventType.ACCOUNT_CREATED, { account: result });
  return result;
}

export function deleteAccount(id: string): boolean {
  const success = storage.deleteAccount(id);
  if (success) {
    eventBus.emit(FinancialEventType.ACCOUNT_DELETED, { id });
  }
  return success;
}

// 5. Settings
export function getSettings(): Settings {
  return storage.getSettings();
}

export function saveSettings(settings: Settings): Settings {
  const result = storage.saveSettings(settings);
  eventBus.emit(FinancialEventType.SETTINGS_UPDATED, { settings: result });
  return result;
}
