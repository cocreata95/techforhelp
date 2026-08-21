import { Transaction, CategorySpending } from '../types';

export interface BudgetAnalysis {
  topCategories: CategorySpending[];
  categoryTotals: { [category: string]: number };
  totalDiscretionary: number;
  totalFixed: number;
  budgetBreakdown503020: {
    needsAmount: number;
    needsPercentage: number;
    wantsAmount: number;
    wantsPercentage: number;
    savingsAmount: number;
    savingsPercentage: number;
  };
}

export function analyzeBudget(
  transactions: Transaction[],
  monthlyIncome: number,
  fixedExpenses: number
): BudgetAnalysis {
  const categoryTotals: { [key: string]: number } = {};
  let totalExpenses = 0;
  let totalDiscretionary = 0;

  transactions.forEach(tx => {
    if (tx.type === 'expense') {
      totalExpenses += tx.amount;
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;

      if (tx.category === 'Rent' || tx.category === 'Utilities') {
        // Essential / Needs
      } else {
        totalDiscretionary += tx.amount;
      }
    }
  });

  const divisor = Math.max(1, totalExpenses);
  const topCategories: CategorySpending[] = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: Math.round((amount / divisor) * 100),
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // 50/30/20 Benchmark mapping
  const needsAmount = fixedExpenses + (categoryTotals['Groceries'] || 0) + (categoryTotals['Utilities'] || 0);
  const wantsAmount = totalDiscretionary;
  const savingsAmount = Math.max(0, monthlyIncome - (needsAmount + wantsAmount));

  const incomeBase = Math.max(1, monthlyIncome);
  const budgetBreakdown503020 = {
    needsAmount,
    needsPercentage: Math.round((needsAmount / incomeBase) * 100),
    wantsAmount,
    wantsPercentage: Math.round((wantsAmount / incomeBase) * 100),
    savingsAmount,
    savingsPercentage: Math.round((savingsAmount / incomeBase) * 100),
  };

  return {
    topCategories,
    categoryTotals,
    totalDiscretionary,
    totalFixed: fixedExpenses,
    budgetBreakdown503020,
  };
}
