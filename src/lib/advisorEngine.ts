import { Transaction, FinancialGoal, Settings, Account, getTransactions, getGoals, getSettings, getAccounts } from './db';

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
  topCategories: Array<{ category: string; amount: number; percentage: number }>;
  recurringBills: Array<{ title: string; category: string; estimatedMonthly: number; frequency: string }>;
  goalsStatus: Array<{
    name: string;
    targetAmount: number;
    currentAmount: number;
    targetDate: string;
    priority: number;
    monthsRemaining: number;
    requiredPerMonth: number;
    isOntrack: boolean;
    progressPercent: number;
  }>;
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

export function formatCurrency(amount: number, symbol: string): string {
  const isNegative = amount < 0;
  return `${isNegative ? '-' : ''}${symbol}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Compute comprehensive local financial metrics
export function computeFinancialHealth(): FinancialHealthMetrics {
  const transactions = getTransactions();
  const goals = getGoals();
  const settings = getSettings();
  const accounts = getAccounts();

  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);

  // 1. Account balances & Net worth
  let liquidCash = 0;
  let creditDebt = 0;

  const accountsSummary = accounts.map(acc => {
    const accLedger = transactions
      .filter(t => t.accountId === acc.id)
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
    const balance = acc.currentBalance + accLedger;

    if (acc.type === 'credit_card' && balance < 0) {
      creditDebt += Math.abs(balance);
    } else if (acc.type !== 'credit_card') {
      liquidCash += balance;
    }

    return {
      institution: acc.institution,
      name: acc.name,
      type: acc.type,
      balance,
    };
  });

  // If no accounts registered, use transactions ledger directly
  const unlinkedLedger = transactions
    .filter(t => !t.accountId)
    .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

  liquidCash += unlinkedLedger;
  const netWorth = liquidCash - creditDebt;

  // 2. Spending Breakdown & Burn Rate
  let recent30DayExpenses = 0;
  const categoryTotals: { [key: string]: number } = {};

  transactions.forEach(tx => {
    const txDate = new Date(tx.date);
    if (tx.type === 'expense') {
      if (txDate >= thirtyDaysAgo) {
        recent30DayExpenses += tx.amount;
      }
      categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
    }
  });

  const totalAllExpenses = Object.values(categoryTotals).reduce((a, b) => a + b, 0) || 1;
  const topCategories = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: Math.round((amount / totalAllExpenses) * 100),
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const burnRate = Math.max(500, settings.fixedExpenses + recent30DayExpenses);
  const monthlySavingsRate = settings.monthlyIncome - burnRate;
  const runwayMonths = burnRate > 0 ? Math.max(0, netWorth / burnRate) : 999;

  // 3. Bankruptcy Risk Tier
  let bankruptcyRisk: 'low' | 'medium' | 'high' | 'critical' = 'low';
  if (netWorth <= 0) {
    bankruptcyRisk = 'critical';
  } else if (runwayMonths < 1.0) {
    bankruptcyRisk = 'high';
  } else if (runwayMonths < 3.0 || monthlySavingsRate < 0) {
    bankruptcyRisk = 'medium';
  } else {
    bankruptcyRisk = 'low';
  }

  // 4. Recurring Bills & Subscriptions detection
  const recurringKeywords = ['rent', 'netflix', 'spotify', 'electric', 'water', 'internet', 'wifi', 'gym', 'apple', 'icloud', 'insurance', 'comcast', 'verizon', 'at&t'];
  const detectedRecurring: { [key: string]: { category: string; amounts: number[]; dates: string[] } } = {};

  transactions.forEach(tx => {
    const titleLower = tx.title.toLowerCase();
    const isKeywordMatch = recurringKeywords.some(k => titleLower.includes(k));
    if (tx.type === 'expense' && (isKeywordMatch || tx.category === 'Rent' || tx.category === 'Utilities')) {
      const key = tx.title.trim();
      if (!detectedRecurring[key]) {
        detectedRecurring[key] = { category: tx.category, amounts: [], dates: [] };
      }
      detectedRecurring[key].amounts.push(tx.amount);
      detectedRecurring[key].dates.push(tx.date);
    }
  });

  const recurringBills = Object.entries(detectedRecurring).map(([title, data]) => {
    const avgAmount = data.amounts.reduce((a, b) => a + b, 0) / data.amounts.length;
    return {
      title,
      category: data.category,
      estimatedMonthly: avgAmount,
      frequency: data.amounts.length > 1 ? 'Monthly' : 'Periodic / Subscription',
    };
  });

  // 5. Goals Status
  const goalsStatus = goals.map(goal => {
    const targetDate = new Date(goal.targetDate);
    const diffTime = Math.max(0, targetDate.getTime() - now.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const monthsRemaining = Math.max(0.1, diffDays / 30.44);

    const needed = Math.max(0, goal.targetAmount - goal.currentAmount);
    const requiredPerMonth = needed / monthsRemaining;
    const isOntrack = monthlySavingsRate >= requiredPerMonth;
    const progressPercent = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));

    return {
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      targetDate: goal.targetDate,
      priority: goal.priority,
      monthsRemaining,
      requiredPerMonth,
      isOntrack,
      progressPercent,
    };
  });

  // 6. Financial Health Score (0 - 100)
  let score = 50;
  // Runway points (+- 25)
  if (runwayMonths >= 6) score += 25;
  else if (runwayMonths >= 3) score += 15;
  else if (runwayMonths >= 1) score -= 10;
  else score -= 30;

  // Savings rate points (+- 15)
  if (monthlySavingsRate > 1000) score += 15;
  else if (monthlySavingsRate > 0) score += 10;
  else score -= 15;

  // Goals progress points (+- 10)
  const ontrackCount = goalsStatus.filter(g => g.isOntrack).length;
  if (goals.length > 0) {
    score += Math.round((ontrackCount / goals.length) * 10);
  }

  const healthScore = Math.max(5, Math.min(100, score));

  // 7. Recent 15 transactions (Sanitized)
  const recentTransactions = transactions.slice(0, 15).map(t => ({
    date: t.date,
    title: t.title,
    category: t.category,
    amount: t.amount,
    type: t.type,
  }));

  return {
    currency: settings.currency,
    netWorth,
    liquidCash,
    creditDebt,
    fixedExpenses: settings.fixedExpenses,
    recent30DayExpenses,
    burnRate,
    monthlyIncome: settings.monthlyIncome,
    monthlySavingsRate,
    runwayMonths,
    bankruptcyRisk,
    healthScore,
    topCategories,
    recurringBills,
    goalsStatus,
    accountsSummary,
    recentTransactions,
  };
}

// Build Structured Context Prompt for Local LLMs
export function buildLocalAdvisorPrompt(metrics: FinancialHealthMetrics, userMessage: string): string {
  const symbol = metrics.currency;

  const accountsText = metrics.accountsSummary.length > 0
    ? metrics.accountsSummary.map(a => `  - ${a.institution} [${a.name}] (${a.type}): ${formatCurrency(a.balance, symbol)}`).join('\n')
    : '  - None registered (Running unlinked cash ledger).';

  const goalsText = metrics.goalsStatus.length > 0
    ? metrics.goalsStatus.map(g => `  - "${g.name}": Target ${formatCurrency(g.targetAmount, symbol)}, Saved ${formatCurrency(g.currentAmount, symbol)} (${g.progressPercent}%), Deadline: ${g.targetDate}, Needs: ${formatCurrency(g.requiredPerMonth, symbol)}/mo (${g.isOntrack ? 'On Track' : 'UNDERFUNDED'})`).join('\n')
    : '  - No goals defined.';

  const categoriesText = metrics.topCategories.length > 0
    ? metrics.topCategories.map(c => `  - ${c.category}: ${formatCurrency(c.amount, symbol)} (${c.percentage}% of all recorded spending)`).join('\n')
    : '  - No expenses recorded yet.';

  const recurringText = metrics.recurringBills.length > 0
    ? metrics.recurringBills.map(r => `  - ${r.title} (${r.category}): ~${formatCurrency(r.estimatedMonthly, symbol)}/mo [${r.frequency}]`).join('\n')
    : '  - No regular recurring subscriptions detected.';

  const transactionsText = metrics.recentTransactions.length > 0
    ? metrics.recentTransactions.map(t => `  - ${t.date} | ${t.title} | ${t.category} | ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount, symbol)}`).join('\n')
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
- Overall Net Worth: ${formatCurrency(metrics.netWorth, symbol)} (Liquid Assets: ${formatCurrency(metrics.liquidCash, symbol)}, Credit Card Liabilities: ${formatCurrency(metrics.creditDebt, symbol)})
- Monthly Net Income: ${formatCurrency(metrics.monthlyIncome, symbol)}
- Fixed Monthly Expenses (Rent, Utilities, Insurances): ${formatCurrency(metrics.fixedExpenses, symbol)}
- Actual Discretionary Spend (Last 30 days): ${formatCurrency(metrics.recent30DayExpenses, symbol)}
- Total Monthly Burn Rate: ${formatCurrency(metrics.burnRate, symbol)}
- Net Monthly Savings Rate: ${metrics.monthlySavingsRate >= 0 ? '+' : ''}${formatCurrency(metrics.monthlySavingsRate, symbol)}/month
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

// Rich Deterministic Heuristics Fallback when Local LLM is offline
export function getLocalHeuristicsResponse(message: string, metrics: FinancialHealthMetrics): string {
  const symbol = metrics.currency;
  const msgLower = message.toLowerCase();

  // 1. Runway & Bankruptcy Analysis
  if (msgLower.includes('runway') || msgLower.includes('bankruptcy') || msgLower.includes('risk') || msgLower.includes('afloat')) {
    let riskBadge = '✅ LOW RISK';
    let riskGuidance = 'You have a healthy savings runway. Continue maintaining your emergency buffer and investing surplus income.';

    if (metrics.netWorth <= 0) {
      riskBadge = '🚨 CRITICAL BANKRUPTCY RISK';
      riskGuidance = 'Your accounts are overdrawn or at zero balance. You are operating on debt. Freeze all non-essential discretionary spending immediately and review essential fixed costs.';
    } else if (metrics.runwayMonths < 1.0) {
      riskBadge = '🚨 HIGH RISK (< 1 Month Runway)';
      riskGuidance = 'You have less than 30 days of liquid cash reserves before total depletion. Avoid any non-vital purchases and prioritize cash retention.';
    } else if (metrics.runwayMonths < 3.0) {
      riskBadge = '⚠️ MODERATE RISK (< 3 Months Runway)';
      riskGuidance = 'Your runway is below the recommended 3-to-6 month safety threshold. Focus on building an emergency cash cushion before making large discretionary commitments.';
    } else if (metrics.monthlySavingsRate < 0) {
      riskBadge = '⚠️ NEGATIVE CASH FLOW';
      riskGuidance = 'You are currently burning more cash each month than you earn. Even with an existing cushion, your net worth is actively decreasing.';
    }

    return `### 📊 Local Runway & Bankruptcy Risk Assessment

**Current Risk Tier**: **${riskBadge}**
**Financial Health Score**: **${metrics.healthScore}/100**

---

| Metric | Current Value | Optimal Target |
| :--- | :--- | :--- |
| **Liquid Net Worth** | **${formatCurrency(metrics.netWorth, symbol)}** | > 3-6x monthly burn |
| **Monthly Burn Rate** | **${formatCurrency(metrics.burnRate, symbol)}** | Fixed + low discretionary |
| **Savings Runway** | **${metrics.runwayMonths > 99 ? '∞' : `${metrics.runwayMonths.toFixed(1)} months`}** | $\ge$ 6.0 months |
| **Monthly Savings Rate** | **${metrics.monthlySavingsRate >= 0 ? '+' : ''}${formatCurrency(metrics.monthlySavingsRate, symbol)}/mo** | $\ge$ 20% of income |

---

#### 💡 Actionable Recommendations:
${riskGuidance}
- **Immediate Savings Opportunity**: Cutting 15% of your discretionary spending (${formatCurrency(metrics.recent30DayExpenses * 0.15, symbol)}/mo) would extend your runway by **+${((metrics.recent30DayExpenses * 0.15) / Math.max(1, metrics.burnRate) * metrics.runwayMonths).toFixed(1)} months**.`;
  }

  // 2. Financial Goals Evaluation
  if (msgLower.includes('goal') || msgLower.includes('save') || msgLower.includes('target') || msgLower.includes('trip')) {
    if (metrics.goalsStatus.length === 0) {
      return `### 🎯 Financial Goals Planning
You do not have any active financial goals registered in Afloat yet.

**How to set a goal:**
1. Click **Add Goal** on your dashboard.
2. Define a target amount (e.g. \`${symbol}5,000\` for an Emergency Fund or Vacation).
3. Set your target completion date.

Afloat will automatically compute your required monthly savings rate and show live feasibility status!`;
    }

    const totalRequired = metrics.goalsStatus.reduce((sum, g) => sum + g.requiredPerMonth, 0);
    const deficit = totalRequired - metrics.monthlySavingsRate;
    const isSurplus = deficit <= 0;

    let goalsTable = '| Goal Name | Target | Saved | Deadline | Req. / Month | Status |\n| :--- | :--- | :--- | :--- | :--- | :--- |\n';
    metrics.goalsStatus.forEach(g => {
      const statusIcon = g.isOntrack ? '✅ On Track' : '⚠️ Underfunded';
      goalsTable += `| **${g.name}** | ${formatCurrency(g.targetAmount, symbol)} | ${formatCurrency(g.currentAmount, symbol)} (${g.progressPercent}%) | ${g.targetDate} | ${formatCurrency(g.requiredPerMonth, symbol)}/mo | ${statusIcon} |\n`;
    });

    return `### 🎯 Active Goals Feasibility Breakdown

${goalsTable}

---

- **Total Required Monthly Contribution**: **${formatCurrency(totalRequired, symbol)}/month**
- **Your Current Surplus Savings Rate**: **${formatCurrency(metrics.monthlySavingsRate, symbol)}/month**
- **Savings Margin**: **${isSurplus ? '✅ Fully Funded' : `⚠️ Deficit of ${formatCurrency(deficit, symbol)}/month`}**

${isSurplus
  ? '🎉 **Great news!** Your current monthly income and spending habits comfortably support all your defined savings goals on schedule.'
  : `💡 **Optimization Tip**: To meet all deadlines without extending dates, look to reduce discretionary spending by **${formatCurrency(deficit, symbol)}/month**.`
}`;
  }

  // 3. Spending Categories & Subscriptions
  if (msgLower.includes('spend') || msgLower.includes('category') || msgLower.includes('subscription') || msgLower.includes('bills') || msgLower.includes('cut')) {
    let catsList = metrics.topCategories.map(c => `- **${c.category}**: ${formatCurrency(c.amount, symbol)} (${c.percentage}% of all expenses)`).join('\n');
    if (!catsList) catsList = '- No expense records available.';

    let subsList = metrics.recurringBills.map(r => `- **${r.title}** (${r.category}): ~${formatCurrency(r.estimatedMonthly, symbol)}/month`).join('\n');
    if (!subsList) subsList = '- No active recurring subscriptions identified.';

    return `### 📌 Spending Categories & Subscription Analysis

#### 🏷️ Top Spending Categories:
${catsList}

#### 🔄 Detected Recurring Bills & Subscriptions:
${subsList}

---

#### 💡 Quick Budget Optimization Opportunities:
1. **Dining Out & Discretionary**: Review non-essential restaurant orders or impulse shopping to boost your monthly savings buffer.
2. **Subscription Audit**: Cancel unused streaming, gaming, or software subscriptions. Saving just ${symbol}50/month increases your annual net worth by **${symbol}600**.`;
  }

  // 4. Default Comprehensive Overview
  return `### 👋 Hello! I am your Local Financial Advisor
*(Operating 100% privately on your local machine)*

Here is your current financial status summary:

- **Net Worth**: **${formatCurrency(metrics.netWorth, symbol)}** (Health Score: **${metrics.healthScore}/100**)
- **Emergency Runway**: **${metrics.runwayMonths > 99 ? '∞' : `${metrics.runwayMonths.toFixed(1)} months`}** (Monthly Burn: **${formatCurrency(metrics.burnRate, symbol)}**)
- **Savings Trajectory**: **${metrics.monthlySavingsRate >= 0 ? '+' : ''}${formatCurrency(metrics.monthlySavingsRate, symbol)}/month**
- **Active Goals**: **${metrics.goalsStatus.length}** (${metrics.goalsStatus.filter(g => g.isOntrack).length} on track)

---

### 🚀 Enable Advanced Local AI Models (Ollama):
You can chat with advanced LLMs (e.g. **Llama 3.2**, **DeepSeek-R1**, **Qwen 2.5**, or **Mistral**) completely offline:
1. Install [Ollama](https://ollama.com) on your machine.
2. Open terminal and run: \`ollama run llama3.2\`
3. Afloat will automatically connect to your local model with zero cloud configuration required!

*(You can ask me anything about your runway, risk of bankruptcy, goals, or budgeting anytime.)*`;
}
