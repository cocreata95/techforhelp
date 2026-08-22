import fs from 'fs';
import path from 'path';

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  accountId?: string; // Linked bank or card account
  paymentMode?: 'digital' | 'cash'; // Track digital vs cash transactions
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  priority: 1 | 2 | 3; // 1 = High, 2 = Medium, 3 = Low
}

export interface Account {
  id: string;
  name: string;
  institution: string;
  type: 'checking' | 'savings' | 'credit_card' | 'stock' | 'dmat' | 'gold' | 'fd' | 'epf_ppf';
  currentBalance: number; // Stored balance baseline
  username?: string; // Optional local scraper username
  password?: string; // Optional local scraper password
}

export interface Settings {
  monthlyIncome: number;
  fixedExpenses: number;
  ollamaUrl: string;
  ollamaModel: string;
  currency: string;
  onboarded?: boolean; // Track onboarding completion
}

export interface RecurringCommitment {
  id: string;
  name: string;
  amount: number;
  dayOfMonth: number;
  type: 'sip' | 'emi' | 'rent' | 'insurance' | 'subscription';
  accountId?: string;
  isActive: boolean;
}

export interface DBData {
  transactions: Transaction[];
  goals: FinancialGoal[];
  settings: Settings;
  accounts: Account[];
  recurring?: RecurringCommitment[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

const DEFAULT_SETTINGS: Settings = {
  monthlyIncome: 120000,
  fixedExpenses: 42000,
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'llama3',
  currency: '₹',
  onboarded: true, // Default true for mock, onboarding wizard sets it false on first run if fresh
};

const DEFAULT_ACCOUNTS: Account[] = [
  { id: 'acc-1', name: 'SBI UPI Savings Account', institution: 'SBI', type: 'savings', currentBalance: 35000 },
  { id: 'acc-2', name: 'HDFC Regalia Credit Card', institution: 'HDFC', type: 'credit_card', currentBalance: -12400 },
  { id: 'acc-3', name: 'Zerodha Demat Portfolio', institution: 'Zerodha', type: 'stock', currentBalance: 180000 },
  { id: 'acc-4', name: 'HDFC Mutual Fund SIP', institution: 'HDFC Mutual Fund', type: 'dmat', currentBalance: 75000 },
  { id: 'acc-5', name: 'SBI Fixed Deposit (FD)', institution: 'SBI', type: 'fd', currentBalance: 50000 },
  { id: 'acc-6', name: 'EPF & PPF Balance', institution: 'EPF India', type: 'epf_ppf', currentBalance: 120000 },
  { id: 'acc-7', name: 'Physical Cash Wallet', institution: 'Cash Register', type: 'checking', currentBalance: 8000 }
];

const DEFAULT_DB: DBData = {
  transactions: [
    { id: '1', title: 'Monthly Salary Credit', category: 'Salary', amount: 120000, type: 'income', date: '2026-08-01', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '2', title: 'MSEB Electricity UPI', category: 'Utilities', amount: 3200, type: 'expense', date: '2026-08-02', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '3', title: 'Apartment Rent Transfer', category: 'Rent', amount: 25000, type: 'expense', date: '2026-08-03', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '4', title: 'HDFC MF SIP Auto-Debit', category: 'Investments', amount: 15000, type: 'expense', date: '2026-08-05', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '5', title: 'Swiggy Gourmet Dinner', category: 'Dining Out', amount: 850, type: 'expense', date: '2026-08-07', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '6', title: 'Local Sabzi Mandi Cash', category: 'Groceries', amount: 650, type: 'expense', date: '2026-08-10', accountId: 'acc-7', paymentMode: 'cash' },
    { id: '7', title: 'Zomato Lunch Combo', category: 'Dining Out', amount: 420, type: 'expense', date: '2026-08-12', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '8', title: 'Auto Rickshaw Ride Cash', category: 'Transport', amount: 120, type: 'expense', date: '2026-08-14', accountId: 'acc-7', paymentMode: 'cash' },
    { id: '9', title: 'Apollo Pharmacy Medicines', category: 'Medical', amount: 1850, type: 'expense', date: '2026-08-10', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '10', title: 'Doctor Consultation Fee', category: 'Medical', amount: 1200, type: 'expense', date: '2026-08-12', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '11', title: 'Full Health Checkup Lab', category: 'Medical', amount: 4500, type: 'expense', date: '2026-07-15', accountId: 'acc-1', paymentMode: 'digital' },
    { id: '12', title: 'Himalaya Wellness OTC', category: 'Medical', amount: 850, type: 'expense', date: '2026-07-22', accountId: 'acc-7', paymentMode: 'cash' }
  ],
  goals: [
    { id: '1', name: 'Emergency Liquid Buffer', targetAmount: 200000, currentAmount: 35000, targetDate: '2026-12-31', priority: 1 },
    { id: '2', name: 'SIP Wealth Target', targetAmount: 500000, currentAmount: 75000, targetDate: '2027-06-30', priority: 2 },
    { id: '3', name: 'Sovereign Gold Bonds', targetAmount: 50000, currentAmount: 10000, targetDate: '2026-11-30', priority: 3 }
  ],
  settings: DEFAULT_SETTINGS,
  accounts: DEFAULT_ACCOUNTS,
  recurring: [
    { id: 'rec-1', name: 'HDFC MF SIP Auto-Debit', amount: 15000, dayOfMonth: 5, type: 'sip', isActive: true, accountId: 'acc-1' },
    { id: 'rec-2', name: 'SBI Home Loan EMI', amount: 20000, dayOfMonth: 10, type: 'emi', isActive: true, accountId: 'acc-1' },
    { id: 'rec-3', name: 'Apartment Rent Transfer', amount: 25000, dayOfMonth: 3, type: 'rent', isActive: true, accountId: 'acc-1' },
    { id: 'rec-4', name: 'Vehicle Loan EMI', amount: 18000, dayOfMonth: 15, type: 'emi', isActive: true, accountId: 'acc-1' },
    { id: 'rec-5', name: 'Tata Play Subscription', amount: 1200, dayOfMonth: 12, type: 'subscription', isActive: true, accountId: 'acc-1' }
  ]
};

// Initialize DB and write defaults if file doesn't exist
export function initDB(): DBData {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const freshDb = {
      ...DEFAULT_DB,
      settings: { ...DEFAULT_SETTINGS, onboarded: true },
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(freshDb, null, 2), 'utf-8');
    return freshDb;
  }

  try {
    const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(fileContent);
    // Backward compatibility checks
    if (!parsed.accounts) {
      parsed.accounts = [];
    }
    if (!parsed.transactions) {
      parsed.transactions = [];
    }
    if (!parsed.goals) {
      parsed.goals = [];
    }
    if (!parsed.settings) {
      parsed.settings = DEFAULT_SETTINGS;
    }
    return parsed;
  } catch (error) {
    console.error('Error reading local JSON database, resetting to default:', error);
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    return DEFAULT_DB;
  }
}

// Write full database content to disk
export function saveDB(data: DBData): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Helper methods for direct DB interactions (Transactions)
export function getTransactions(): Transaction[] {
  const db = initDB();
  return db.transactions.sort((a, b) => b.date.localeCompare(a.date)); // Sort by newest date
}

export function addTransaction(tx: Omit<Transaction, 'id'>): Transaction {
  const db = initDB();
  
  // Deduplication check
  const existing = db.transactions.find(t => 
    t.date === tx.date && 
    t.title.toLowerCase().trim() === tx.title.toLowerCase().trim() && 
    t.amount === tx.amount && 
    t.type === tx.type &&
    (tx.accountId ? t.accountId === tx.accountId : true)
  );

  if (existing) {
    return existing; // Return existing instead of duplicate creation
  }

  const newTx: Transaction = {
    ...tx,
    id: Math.random().toString(36).substring(2, 11),
  };
  db.transactions.push(newTx);
  saveDB(db);
  return newTx;
}

export function addTransactions(txs: Omit<Transaction, 'id'>[]): Transaction[] {
  const db = initDB();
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
    saveDB(db);
  }
  return addedTxs;
}

export function deleteTransaction(id: string): boolean {
  const db = initDB();
  const initialLength = db.transactions.length;
  db.transactions = db.transactions.filter(tx => tx.id !== id);
  if (db.transactions.length !== initialLength) {
    saveDB(db);
    return true;
  }
  return false;
}

// Goals helper methods
export function getGoals(): FinancialGoal[] {
  const db = initDB();
  return db.goals;
}

export function saveGoal(goal: Omit<FinancialGoal, 'id'> & { id?: string }): FinancialGoal {
  const db = initDB();
  if (goal.id) {
    // Edit existing goal
    const index = db.goals.findIndex(g => g.id === goal.id);
    if (index !== -1) {
      const updatedGoal: FinancialGoal = {
        ...goal,
        id: goal.id,
      } as FinancialGoal;
      db.goals[index] = updatedGoal;
      saveDB(db);
      return updatedGoal;
    }
  }
  
  // Create new goal
  const newGoal: FinancialGoal = {
    ...goal,
    id: Math.random().toString(36).substring(2, 11),
  } as FinancialGoal;
  db.goals.push(newGoal);
  saveDB(db);
  return newGoal;
}

export function deleteGoal(id: string): boolean {
  const db = initDB();
  const initialLength = db.goals.length;
  db.goals = db.goals.filter(g => g.id !== id);
  if (db.goals.length !== initialLength) {
    saveDB(db);
    return true;
  }
  return false;
}

// Accounts Helper Methods
export function getAccounts(): Account[] {
  const db = initDB();
  return db.accounts || [];
}

export function saveAccount(account: Omit<Account, 'id'> & { id?: string }): Account {
  const db = initDB();
  if (account.id) {
    // Update existing
    const index = db.accounts.findIndex(a => a.id === account.id);
    if (index !== -1) {
      const updatedAcc: Account = {
        ...account,
        id: account.id,
      } as Account;
      db.accounts[index] = updatedAcc;
      saveDB(db);
      return updatedAcc;
    }
  }

  // Create new
  const newAcc: Account = {
    ...account,
    id: Math.random().toString(36).substring(2, 11),
  };
  db.accounts.push(newAcc);
  saveDB(db);
  return newAcc;
}

export function deleteAccount(id: string): boolean {
  const db = initDB();
  const initialLength = db.accounts.length;
  // Remove account
  db.accounts = db.accounts.filter(a => a.id !== id);
  // Optional: Nullify transaction account attachments
  db.transactions = db.transactions.map(tx => {
    if (tx.accountId === id) {
      return { ...tx, accountId: undefined };
    }
    return tx;
  });
  if (db.accounts.length !== initialLength) {
    saveDB(db);
    return true;
  }
  return false;
}

// Settings Helpers
export function getSettings(): Settings {
  const db = initDB();
  return db.settings || DEFAULT_SETTINGS;
}

export function saveSettings(settings: Settings): Settings {
  const db = initDB();
  db.settings = settings;
  saveDB(db);
  return settings;
}

// Recurring Commitments Helpers
export function getRecurring(): RecurringCommitment[] {
  const db = initDB();
  return db.recurring || [];
}

export function saveRecurring(item: Omit<RecurringCommitment, 'id'> & { id?: string }): RecurringCommitment {
  const db = initDB();
  if (!db.recurring) db.recurring = [];
  
  const newItem: RecurringCommitment = {
    ...item,
    id: item.id || Math.random().toString(36).substring(2, 9),
  };
  
  const idx = db.recurring.findIndex(r => r.id === newItem.id);
  if (idx > -1) {
    db.recurring[idx] = newItem;
  } else {
    db.recurring.push(newItem);
  }
  
  saveDB(db);
  return newItem;
}

export function deleteRecurring(id: string): boolean {
  const db = initDB();
  if (!db.recurring) return false;
  const initialLen = db.recurring.length;
  db.recurring = db.recurring.filter(r => r.id !== id);
  if (db.recurring.length !== initialLen) {
    saveDB(db);
    return true;
  }
  return false;
}
