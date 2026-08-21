import { Transaction, FinancialGoal, Account, Settings } from '../types';

export enum FinancialEventType {
  TRANSACTION_ADDED = 'TRANSACTION_ADDED',
  TRANSACTIONS_BATCH_ADDED = 'TRANSACTIONS_BATCH_ADDED',
  TRANSACTION_DELETED = 'TRANSACTION_DELETED',
  GOAL_CREATED = 'GOAL_CREATED',
  GOAL_UPDATED = 'GOAL_UPDATED',
  GOAL_DELETED = 'GOAL_DELETED',
  ACCOUNT_CREATED = 'ACCOUNT_CREATED',
  ACCOUNT_DELETED = 'ACCOUNT_DELETED',
  SETTINGS_UPDATED = 'SETTINGS_UPDATED',
  CSV_IMPORTED = 'CSV_IMPORTED',
  ANALYTICS_INVALIDATED = 'ANALYTICS_INVALIDATED',
}

export interface FinancialEventPayloads {
  [FinancialEventType.TRANSACTION_ADDED]: { transaction: Transaction };
  [FinancialEventType.TRANSACTIONS_BATCH_ADDED]: { transactions: Transaction[]; count: number };
  [FinancialEventType.TRANSACTION_DELETED]: { id: string };
  [FinancialEventType.GOAL_CREATED]: { goal: FinancialGoal };
  [FinancialEventType.GOAL_UPDATED]: { goal: FinancialGoal };
  [FinancialEventType.GOAL_DELETED]: { id: string };
  [FinancialEventType.ACCOUNT_CREATED]: { account: Account };
  [FinancialEventType.ACCOUNT_DELETED]: { id: string };
  [FinancialEventType.SETTINGS_UPDATED]: { settings: Settings };
  [FinancialEventType.CSV_IMPORTED]: { count: number; accountId?: string };
  [FinancialEventType.ANALYTICS_INVALIDATED]: { timestamp: number };
}

export type EventHandler<T extends FinancialEventType> = (payload: FinancialEventPayloads[T]) => void | Promise<void>;
