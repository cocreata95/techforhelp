import fs from 'fs';
import path from 'path';
import { IStorageProvider } from './IStorageProvider';
import { DBData, Transaction, FinancialGoal, Account, Settings } from '../types';

export class JsonStorageProvider implements IStorageProvider {
  private readonly dbDir: string;
  private readonly dbFile: string;

  private readonly defaultSettings: Settings = {
    monthlyIncome: 4500,
    fixedExpenses: 2200,
    ollamaUrl: 'http://localhost:11434',
    ollamaModel: 'llama3',
    currency: '$',
    onboarded: true,
  };

  private readonly defaultAccounts: Account[] = [
    { id: 'acc-1', name: 'Primary Checking', institution: 'Chase', type: 'checking', currentBalance: 4000 },
    { id: 'acc-2', name: 'Sapphire Visa Card', institution: 'Chase', type: 'credit_card', currentBalance: -1448 },
  ];

  private readonly defaultDB: DBData = {
    transactions: [
      { id: '1', date: '2026-08-01', title: 'Salary Payout', category: 'Salary', amount: 4500, type: 'income', accountId: 'acc-1' },
      { id: '2', date: '2026-08-02', title: 'Monthly Apartment Rent', category: 'Rent', amount: 1500, type: 'expense', accountId: 'acc-1' },
      { id: '3', date: '2026-08-03', title: 'Whole Foods Market', category: 'Groceries', amount: 180, type: 'expense', accountId: 'acc-2' },
      { id: '4', date: '2026-08-05', title: 'Starbucks Coffee', category: 'Dining Out', amount: 18, type: 'expense', accountId: 'acc-2' },
      { id: '5', date: '2026-08-07', title: 'Electric Bill', category: 'Utilities', amount: 120, type: 'expense', accountId: 'acc-2' },
      { id: '6', date: '2026-08-10', title: 'Sushi Dinner', category: 'Dining Out', amount: 95, type: 'expense', accountId: 'acc-2' },
      { id: '7', date: '2026-08-12', title: 'Uber Ride', category: 'Transport', amount: 35, type: 'expense', accountId: 'acc-2' },
    ],
    goals: [
      { id: '1', name: 'Emergency Fund', targetAmount: 10000, currentAmount: 2500, targetDate: '2026-12-31', priority: 1 },
      { id: '2', name: 'Going Out Trip', targetAmount: 1500, currentAmount: 300, targetDate: '2026-11-30', priority: 2 },
    ],
    settings: this.defaultSettings,
    accounts: this.defaultAccounts,
  };

  constructor(customPath?: string) {
    this.dbDir = customPath ? path.dirname(customPath) : path.join(process.cwd(), 'data');
    this.dbFile = customPath || path.join(this.dbDir, 'db.json');
  }

  public init(): DBData {
    if (!fs.existsSync(this.dbDir)) {
      fs.mkdirSync(this.dbDir, { recursive: true });
    }

    if (!fs.existsSync(this.dbFile)) {
      const freshDb: DBData = {
        ...this.defaultDB,
        settings: { ...this.defaultSettings, onboarded: false },
        transactions: [],
        goals: [],
        accounts: [],
      };
      fs.writeFileSync(this.dbFile, JSON.stringify(freshDb, null, 2), 'utf-8');
      return freshDb;
    }

    return this.load();
  }

  public load(): DBData {
    try {
      if (!fs.existsSync(this.dbFile)) {
        return this.init();
      }
      const fileContent = fs.readFileSync(this.dbFile, 'utf-8');
      const parsed = JSON.parse(fileContent);

      if (!Array.isArray(parsed.accounts)) parsed.accounts = [];
      if (!Array.isArray(parsed.transactions)) parsed.transactions = [];
      if (!Array.isArray(parsed.goals)) parsed.goals = [];
      if (!parsed.settings) parsed.settings = this.defaultSettings;

      return parsed;
    } catch (error) {
      console.error('Error reading local JSON database, resetting to fallback structure:', error);
      return this.defaultDB;
    }
  }

  public save(data: DBData): void {
    if (!fs.existsSync(this.dbDir)) {
      fs.mkdirSync(this.dbDir, { recursive: true });
    }
    fs.writeFileSync(this.dbFile, JSON.stringify(data, null, 2), 'utf-8');
  }

  public getTransactions(): Transaction[] {
    const db = this.load();
    return db.transactions.sort((a, b) => b.date.localeCompare(a.date));
  }

  public addTransaction(tx: Omit<Transaction, 'id'>): Transaction {
    const db = this.load();

    const existing = db.transactions.find(t =>
      t.date === tx.date &&
      t.title.toLowerCase().trim() === tx.title.toLowerCase().trim() &&
      t.amount === tx.amount &&
      t.type === tx.type &&
      (tx.accountId ? t.accountId === tx.accountId : true)
    );

    if (existing) {
      return existing;
    }

    const newTx: Transaction = {
      ...tx,
      id: Math.random().toString(36).substring(2, 11),
    };
    db.transactions.push(newTx);
    this.save(db);
    return newTx;
  }

  public addTransactions(txs: Omit<Transaction, 'id'>[]): Transaction[] {
    const db = this.load();
    const addedTxs: Transaction[] = [];

    for (const tx of txs) {
      const isDuplicate = db.transactions.some(t =>
        t.date === tx.date &&
        t.title.toLowerCase().trim() === tx.title.toLowerCase().trim() &&
        t.amount === tx.amount &&
        t.type === tx.type &&
        (tx.accountId ? t.accountId === tx.accountId : true)
      );

      if (!isDuplicate) {
        const newTx: Transaction = {
          ...tx,
          id: Math.random().toString(36).substring(2, 11),
        };
        db.transactions.push(newTx);
        addedTxs.push(newTx);
      }
    }

    if (addedTxs.length > 0) {
      this.save(db);
    }
    return addedTxs;
  }

  public deleteTransaction(id: string): boolean {
    const db = this.load();
    const initialLength = db.transactions.length;
    db.transactions = db.transactions.filter(tx => tx.id !== id);
    if (db.transactions.length !== initialLength) {
      this.save(db);
      return true;
    }
    return false;
  }

  public getGoals(): FinancialGoal[] {
    const db = this.load();
    return db.goals;
  }

  public saveGoal(goal: Omit<FinancialGoal, 'id'> & { id?: string }): FinancialGoal {
    const db = this.load();
    if (goal.id) {
      const index = db.goals.findIndex(g => g.id === goal.id);
      if (index !== -1) {
        const updated: FinancialGoal = { ...goal, id: goal.id } as FinancialGoal;
        db.goals[index] = updated;
        this.save(db);
        return updated;
      }
    }

    const newGoal: FinancialGoal = {
      ...goal,
      id: Math.random().toString(36).substring(2, 11),
    } as FinancialGoal;
    db.goals.push(newGoal);
    this.save(db);
    return newGoal;
  }

  public deleteGoal(id: string): boolean {
    const db = this.load();
    const initialLength = db.goals.length;
    db.goals = db.goals.filter(g => g.id !== id);
    if (db.goals.length !== initialLength) {
      this.save(db);
      return true;
    }
    return false;
  }

  public getAccounts(): Account[] {
    const db = this.load();
    return db.accounts || [];
  }

  public saveAccount(account: Omit<Account, 'id'> & { id?: string }): Account {
    const db = this.load();
    if (account.id) {
      const index = db.accounts.findIndex(a => a.id === account.id);
      if (index !== -1) {
        const updated: Account = { ...account, id: account.id } as Account;
        db.accounts[index] = updated;
        this.save(db);
        return updated;
      }
    }

    const newAcc: Account = {
      ...account,
      id: Math.random().toString(36).substring(2, 11),
    };
    db.accounts.push(newAcc);
    this.save(db);
    return newAcc;
  }

  public deleteAccount(id: string): boolean {
    const db = this.load();
    const initialLength = db.accounts.length;
    db.accounts = db.accounts.filter(a => a.id !== id);
    db.transactions = db.transactions.map(tx => {
      if (tx.accountId === id) {
        return { ...tx, accountId: undefined };
      }
      return tx;
    });

    if (db.accounts.length !== initialLength) {
      this.save(db);
      return true;
    }
    return false;
  }

  public getSettings(): Settings {
    const db = this.load();
    return db.settings || this.defaultSettings;
  }

  public saveSettings(settings: Settings): Settings {
    const db = this.load();
    db.settings = settings;
    this.save(db);
    return settings;
  }
}
