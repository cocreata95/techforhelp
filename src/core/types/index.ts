export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  accountId?: string;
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
  type: 'checking' | 'savings' | 'credit_card' | 'stock' | 'dmat';
  currentBalance: number;
  username?: string;
  password?: string;
}

export interface Settings {
  monthlyIncome: number;
  fixedExpenses: number;
  ollamaUrl: string;
  ollamaModel: string;
  currency: string;
  onboarded?: boolean;
}

export interface DBData {
  transactions: Transaction[];
  goals: FinancialGoal[];
  settings: Settings;
  accounts: Account[];
}

export interface CategorySpending {
  category: string;
  amount: number;
  percentage: number;
}

export interface RecurringBill {
  title: string;
  category: string;
  estimatedMonthly: number;
  frequency: string;
}

export interface GoalStatus {
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  priority: number;
  monthsRemaining: number;
  requiredPerMonth: number;
  isOntrack: boolean;
  progressPercent: number;
}

export interface FinancialHealthMetrics {
  currency: string;
  netWorth: number;
  liquidCash: number;
  creditDebt: number;
  fixedExpenses: number;
  recent30DayExpenses: number;
  burnRate: number;
  monthlyIncome: number;
  monthlySavingsRate: number;
  runwayMonths: number;
  bankruptcyRisk: 'low' | 'medium' | 'high' | 'critical';
  healthScore: number;
  topCategories: CategorySpending[];
  recurringBills: RecurringBill[];
  goalsStatus: GoalStatus[];
  accountsSummary: Array<{
    institution: string;
    name: string;
    type: string;
    balance: number;
  }>;
  recentTransactions: Array<{
    date: string;
    title: string;
    category: string;
    amount: number;
    type: string;
  }>;
}
