import { Transaction } from '../types';

export interface CashFlowMetrics {
  totalIncome: number;
  totalExpense: number;
  recent30DayExpense: number;
  recent60DayExpense: number;
  recent90DayExpense: number;
  averageMonthlyExpense: number;
  monthlySavingsRate: number;
}

export function calculateCashFlow(
  transactions: Transaction[],
  monthlyIncome: number,
  fixedExpenses: number,
  referenceDate: Date = new Date()
): CashFlowMetrics {
  const d30 = new Date(referenceDate);
  d30.setDate(referenceDate.getDate() - 30);

  const d60 = new Date(referenceDate);
  d60.setDate(referenceDate.getDate() - 60);

  const d90 = new Date(referenceDate);
  d90.setDate(referenceDate.getDate() - 90);

  let totalIncome = 0;
  let totalExpense = 0;
  let recent30DayExpense = 0;
  let recent60DayExpense = 0;
  let recent90DayExpense = 0;

  transactions.forEach(tx => {
    const txDate = new Date(tx.date);
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
      if (txDate >= d30) recent30DayExpense += tx.amount;
      if (txDate >= d60) recent60DayExpense += tx.amount;
      if (txDate >= d90) recent90DayExpense += tx.amount;
    }
  });

  const effectiveMonthlyBurn = Math.max(500, fixedExpenses + recent30DayExpense);
  const monthlySavingsRate = monthlyIncome - effectiveMonthlyBurn;
  const averageMonthlyExpense = recent90DayExpense > 0 ? (recent90DayExpense / 3) : recent30DayExpense;

  return {
    totalIncome,
    totalExpense,
    recent30DayExpense,
    recent60DayExpense,
    recent90DayExpense,
    averageMonthlyExpense,
    monthlySavingsRate,
  };
}
