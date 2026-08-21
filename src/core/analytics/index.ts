import { calculateNetWorth } from './netWorth';
import { calculateCashFlow } from './cashflow';
import { calculateRunway } from './runway';
import { analyzeBudget } from './budget';
import { calculateHealthScore } from './scoring';
import { evaluateGoals } from './goals';
import { detectSubscriptions } from './subscriptions';
import { detectAnomalies } from './anomalies';
import { simulatePurchase } from './forecasting';
import { DBData, FinancialHealthMetrics } from '../types';

export function computeAllFinancialMetrics(dbData: DBData, referenceDate: Date = new Date()): FinancialHealthMetrics {
  const { transactions, goals, settings, accounts } = dbData;

  // 1. Net worth & liquid cash
  const netWorthData = calculateNetWorth(accounts, transactions);

  // 2. Cash flow
  const cashFlow = calculateCashFlow(transactions, settings.monthlyIncome, settings.fixedExpenses, referenceDate);

  // 3. Runway & Risk
  const runwayData = calculateRunway(
    netWorthData.netWorth,
    settings.fixedExpenses,
    cashFlow.recent30DayExpense,
    cashFlow.monthlySavingsRate,
    referenceDate
  );

  // 4. Budget & Categories
  const budget = analyzeBudget(transactions, settings.monthlyIncome, settings.fixedExpenses);

  // 5. Goals
  const goalsEvaluation = evaluateGoals(goals, cashFlow.monthlySavingsRate, referenceDate);

  // 6. Subscriptions
  const subscriptionData = detectSubscriptions(transactions);

  // 7. Health score
  const scoreData = calculateHealthScore(
    runwayData.runwayMonths,
    cashFlow.monthlySavingsRate,
    goalsEvaluation.goalsStatus,
    netWorthData.creditDebt,
    netWorthData.liquidCash
  );

  // Recent 15 transactions
  const recentTransactions = transactions.slice(0, 15).map(t => ({
    date: t.date,
    title: t.title,
    category: t.category,
    amount: t.amount,
    type: t.type,
  }));

  return {
    currency: settings.currency || '$',
    netWorth: netWorthData.netWorth,
    liquidCash: netWorthData.liquidCash,
    creditDebt: netWorthData.creditDebt,
    fixedExpenses: settings.fixedExpenses,
    recent30DayExpenses: cashFlow.recent30DayExpense,
    burnRate: runwayData.burnRate,
    monthlyIncome: settings.monthlyIncome,
    monthlySavingsRate: cashFlow.monthlySavingsRate,
    runwayMonths: runwayData.runwayMonths,
    bankruptcyRisk: runwayData.bankruptcyRisk,
    healthScore: scoreData.totalScore,
    topCategories: budget.topCategories,
    recurringBills: subscriptionData.recurringBills,
    goalsStatus: goalsEvaluation.goalsStatus,
    accountsSummary: netWorthData.accountsSummary,
    recentTransactions,
  };
}

export * from './netWorth';
export * from './cashflow';
export * from './runway';
export * from './budget';
export * from './scoring';
export * from './goals';
export * from './subscriptions';
export * from './anomalies';
export * from './forecasting';
