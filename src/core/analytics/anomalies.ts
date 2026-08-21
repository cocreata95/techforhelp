import { Transaction } from '../types';

export interface SpendingAnomaly {
  transaction: Transaction;
  reason: 'spike' | 'duplicate' | 'unusual_category';
  description: string;
  severity: 'low' | 'medium' | 'high';
}

export function detectAnomalies(transactions: Transaction[]): SpendingAnomaly[] {
  const anomalies: SpendingAnomaly[] = [];
  const expenses = transactions.filter(t => t.type === 'expense');

  if (expenses.length < 3) return [];

  // 1. Calculate category averages & standard deviations
  const categoryAmounts: { [cat: string]: number[] } = {};
  expenses.forEach(tx => {
    if (!categoryAmounts[tx.category]) categoryAmounts[tx.category] = [];
    categoryAmounts[tx.category].push(tx.amount);
  });

  const categoryStats: { [cat: string]: { avg: number; stdDev: number } } = {};
  Object.entries(categoryAmounts).forEach(([cat, amounts]) => {
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const variance = amounts.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    categoryStats[cat] = { avg, stdDev };
  });

  // 2. Identify outlier spikes (amount > 2.5 * average for category)
  expenses.forEach(tx => {
    const stats = categoryStats[tx.category];
    if (stats && tx.amount > stats.avg * 2.5 && tx.amount > 100) {
      anomalies.push({
        transaction: tx,
        reason: 'spike',
        description: `Expense of $${tx.amount.toFixed(2)} is 2.5x above the category average ($${stats.avg.toFixed(2)}).`,
        severity: tx.amount > 500 ? 'high' : 'medium',
      });
    }
  });

  // 3. Identify potential duplicate charges (same title, same amount within 3 days)
  for (let i = 0; i < expenses.length; i++) {
    for (let j = i + 1; j < expenses.length; j++) {
      const a = expenses[i];
      const b = expenses[j];
      if (a.title.toLowerCase().trim() === b.title.toLowerCase().trim() && a.amount === b.amount) {
        const diffDays = Math.abs(new Date(a.date).getTime() - new Date(b.date).getTime()) / (1000 * 60 * 60 * 24);
        if (diffDays <= 3 && a.id !== b.id) {
          anomalies.push({
            transaction: a,
            reason: 'duplicate',
            description: `Possible duplicate charge with "${b.title}" ($${a.amount.toFixed(2)}) on ${b.date}.`,
            severity: 'medium',
          });
        }
      }
    }
  }

  return anomalies;
}
