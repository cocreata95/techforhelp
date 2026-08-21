import { Transaction, RecurringBill } from '../types';

const DEFAULT_RECURRING_KEYWORDS = [
  'rent', 'netflix', 'spotify', 'electric', 'water', 'internet', 'wifi',
  'gym', 'apple', 'icloud', 'insurance', 'comcast', 'verizon', 'at&t',
  'disney', 'hulu', 'prime', 'youtube', 'github', 'openai', 'chatgpt'
];

export interface SubscriptionAudit {
  recurringBills: RecurringBill[];
  totalMonthlyRecurring: number;
  annualRecurringCost: number;
}

export function detectSubscriptions(
  transactions: Transaction[],
  customKeywords: string[] = DEFAULT_RECURRING_KEYWORDS
): SubscriptionAudit {
  const detected: { [key: string]: { category: string; amounts: number[]; dates: string[] } } = {};

  transactions.forEach(tx => {
    if (tx.type === 'expense') {
      const titleLower = tx.title.toLowerCase();
      const isMatch = customKeywords.some(k => titleLower.includes(k));
      if (isMatch || tx.category === 'Rent' || tx.category === 'Utilities') {
        const key = tx.title.trim();
        if (!detected[key]) {
          detected[key] = { category: tx.category, amounts: [], dates: [] };
        }
        detected[key].amounts.push(tx.amount);
        detected[key].dates.push(tx.date);
      }
    }
  });

  let totalMonthlyRecurring = 0;

  const recurringBills: RecurringBill[] = Object.entries(detected).map(([title, data]) => {
    const avgAmount = data.amounts.reduce((a, b) => a + b, 0) / data.amounts.length;
    totalMonthlyRecurring += avgAmount;
    return {
      title,
      category: data.category,
      estimatedMonthly: avgAmount,
      frequency: data.amounts.length > 1 ? 'Monthly' : 'Periodic / Subscription',
    };
  });

  return {
    recurringBills,
    totalMonthlyRecurring,
    annualRecurringCost: totalMonthlyRecurring * 12,
  };
}
