import { FinancialHealthMetrics } from '../types';

export function formatPromptCurrency(amount: number, symbol: string): string {
  const isNegative = amount < 0;
  return `${isNegative ? '-' : ''}${symbol}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function buildSystemContextPrompt(metrics: FinancialHealthMetrics, userMessage: string): string {
  const symbol = metrics.currency;

  const accountsText = metrics.accountsSummary.length > 0
    ? metrics.accountsSummary.map(a => `  - ${a.institution} [${a.name}] (${a.type}): ${formatPromptCurrency(a.balance, symbol)}`).join('\n')
    : '  - None registered (Running unlinked cash ledger).';

  const goalsText = metrics.goalsStatus.length > 0
    ? metrics.goalsStatus.map(g => `  - "${g.name}": Target ${formatPromptCurrency(g.targetAmount, symbol)}, Saved ${formatPromptCurrency(g.currentAmount, symbol)} (${g.progressPercent}%), Deadline: ${g.targetDate}, Needs: ${formatPromptCurrency(g.requiredPerMonth, symbol)}/mo (${g.isOntrack ? 'On Track' : 'UNDERFUNDED'})`).join('\n')
    : '  - No goals defined.';

  const categoriesText = metrics.topCategories.length > 0
    ? metrics.topCategories.map(c => `  - ${c.category}: ${formatPromptCurrency(c.amount, symbol)} (${c.percentage}% of total expenses)`).join('\n')
    : '  - No expenses recorded yet.';

  const recurringText = metrics.recurringBills.length > 0
    ? metrics.recurringBills.map(r => `  - ${r.title} (${r.category}): ~${formatPromptCurrency(r.estimatedMonthly, symbol)}/mo [${r.frequency}]`).join('\n')
    : '  - No regular recurring subscriptions detected.';

  const transactionsText = metrics.recentTransactions.length > 0
    ? metrics.recentTransactions.map(t => `  - ${t.date} | ${t.title} | ${t.category} | ${t.type === 'income' ? '+' : '-'}${formatPromptCurrency(t.amount, symbol)}`).join('\n')
    : '  - No recent transactions.';

  return `You are Afloat, a private, 100% offline Personal Finance AI Advisor running locally on the user's computer.

### STRICT PRIVACY & LOCAL OPERATING RULES:
1. All financial data is private and remains strictly on this machine.
2. Provide strategic, actionable, encouraging, and math-grounded financial advice based solely on the context provided below.
3. If the user asks about risk of bankruptcy or emergency runway, be realistic and highlight potential cash crunches.
4. Format your responses with clean GitHub Markdown (using bolding, bullet points, headers, and tables when helpful).
5. Never invent accounts or hallucinate external banking connections.

### USER'S LOCAL FINANCIAL SNAPSHOT:
- Currency Symbol: ${symbol}
- Overall Net Worth: ${formatPromptCurrency(metrics.netWorth, symbol)} (Liquid Assets: ${formatPromptCurrency(metrics.liquidCash, symbol)}, Credit Liabilities: ${formatPromptCurrency(metrics.creditDebt, symbol)})
- Monthly Net Income: ${formatPromptCurrency(metrics.monthlyIncome, symbol)}
- Fixed Monthly Expenses (Rent, Utilities, Insurances): ${formatPromptCurrency(metrics.fixedExpenses, symbol)}
- Actual Discretionary Spend (Last 30 days): ${formatPromptCurrency(metrics.recent30DayExpenses, symbol)}
- Total Monthly Burn Rate: ${formatPromptCurrency(metrics.burnRate, symbol)}
- Net Monthly Savings Rate: ${metrics.monthlySavingsRate >= 0 ? '+' : ''}${formatPromptCurrency(metrics.monthlySavingsRate, symbol)}/month
- Liquid Savings Runway: ${metrics.runwayMonths > 99 ? 'Over 99 months' : `${metrics.runwayMonths.toFixed(1)} months`}
- Bankruptcy / Depletion Risk: ${metrics.bankruptcyRisk.toUpperCase()}
- Overall Financial Health Score: ${metrics.healthScore}/100

### REGISTERED ACCOUNTS:
${accountsText}

### TOP SPENDING CATEGORIES:
${categoriesText}

### DETECTED RECURRING BILLS & SUBSCRIPTIONS:
${recurringText}

### ACTIVE FINANCIAL GOALS:
${goalsText}

### RECENT TRANSACTIONS (Up to 15):
${transactionsText}

Respond directly and helpfully to the user's query: "${userMessage}".`;
}
