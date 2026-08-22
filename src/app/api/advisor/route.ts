import { NextResponse } from 'next/server';
import { getTransactions, getGoals, getSettings, getAccounts } from '@/lib/db';

// Quick helper to format currency values
function formatVal(amount: number, symbol: string): string {
  return `${symbol}${Math.abs(amount).toFixed(2)}`;
}

// Built-in Rule-Based Local Financial Advisor (Heuristics Fallback)
function getLocalHeuristicsAnalysis(message: string, symbol: string): string {
  const transactions = getTransactions();
  const goals = getGoals();
  const settings = getSettings();
  
  // Calculate Balance
  let balance = 0;
  let totalIncome = 0;
  let totalExpense = 0;
  const categories: { [key: string]: number } = {};
  
  // Filter for last 30 days
  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 30);
  
  let recentExpense = 0;
  
  transactions.forEach(tx => {
    const txDate = new Date(tx.date);
    if (tx.type === 'income') {
      balance += tx.amount;
      totalIncome += tx.amount;
    } else {
      balance -= tx.amount;
      totalExpense += tx.amount;
      if (txDate >= thirtyDaysAgo) {
        recentExpense += tx.amount;
      }
      categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
    }
  });

  // Medical Analytics calculations
  const medicalTransactions = transactions.filter(t => t.category === 'Medical');
  const currentMonthStr = new Date().toISOString().substring(0, 7);
  
  const currentMonthMedical = medicalTransactions
    .filter(t => t.date.substring(0, 7) === currentMonthStr && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const historicalMedical = medicalTransactions
    .filter(t => t.date.substring(0, 7) !== currentMonthStr && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const uniqueMonthsWithMedical = new Set(
    medicalTransactions
      .filter(t => t.date.substring(0, 7) !== currentMonthStr && t.type === 'expense')
      .map(t => t.date.substring(0, 7))
  );
  
  const totalMedicalMonths = Math.max(1, uniqueMonthsWithMedical.size);
  const avgMonthlyMedical = historicalMedical / totalMedicalMonths;
  const medicalLeewayBuffer = Math.max(15000, avgMonthlyMedical * 3);
  
  const burnRate = Math.max(500, Math.max(recentExpense, settings.fixedExpenses));
  const runwayMonths = burnRate > 0 ? Math.max(0, balance / burnRate) : 999;
  const savingsRate = settings.monthlyIncome - burnRate;
  
  // Find top expense categories
  const sortedCategories = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  
  let topCatsString = sortedCategories.map(([cat, amt]) => `- **${cat}**: ${formatVal(amt, symbol)}`).join('\n');
  if (topCatsString.length === 0) {
    topCatsString = '- No expenses recorded yet.';
  }
  
  // Check goals
  let goalStatus = '';
  let totalGoalRequiredSavings = 0;
  
  goals.forEach(goal => {
    const targetDate = new Date(goal.targetDate);
    const diffTime = Math.max(0, targetDate.getTime() - now.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const monthsRemaining = Math.max(0.1, diffDays / 30.44);
    
    const needed = Math.max(0, goal.targetAmount - goal.currentAmount);
    const requiredPerMonth = needed / monthsRemaining;
    totalGoalRequiredSavings += requiredPerMonth;
    
    const goalStatusLabel = savingsRate >= requiredPerMonth ? '✅ On Track' : '⚠️ Underfunded';
    goalStatus += `- **${goal.name}** (Target: ${formatVal(goal.targetAmount, symbol)} by ${goal.targetDate}): Need ${formatVal(requiredPerMonth, symbol)}/mo. Status: **${goalStatusLabel}**\n`;
  });
  
  if (goalStatus.length === 0) {
    goalStatus = '- No financial goals defined yet. Add some in the Goals section!';
  }
  
  const msgLower = message.toLowerCase();
  
  // Custom responses based on keywords
  if (msgLower.includes('runway') || msgLower.includes('bankruptcy') || msgLower.includes('afloat') || msgLower.includes('risk')) {
    let riskLevel = 'LOW';
    let riskColor = 'green';
    let advice = 'You are in a healthy position. Keep maintaining your savings buffer!';
    
    if (balance <= 0) {
      riskLevel = 'CRITICAL';
      riskColor = 'red';
      advice = '🚨 **CRITICAL WARNING:** Your account balance is zero or negative. You are currently bankrupt. Stop all discretionary spending immediately!';
    } else if (runwayMonths < 1) {
      riskLevel = 'HIGH';
      riskColor = 'red';
      advice = '⚠️ **HIGH RISK:** Your current liquid runway is less than 1 month. You are at severe risk of insolvency if you experience a minor financial emergency. Reduce spending immediately.';
    } else if (runwayMonths < 3) {
      riskLevel = 'MODERATE';
      riskColor = 'orange';
      advice = '⚠️ **MODERATE RISK:** Your runway is less than 3 months. It is highly recommended to build a 3-6 month emergency fund before spending on non-essentials.';
    } else if (savingsRate < 0) {
      riskLevel = 'MODERATE';
      advice = '⚠️ **WARNING:** You are spending more than you earn. Although your runway is currently fine, your net worth is actively shrinking.';
    }
    
    return `### 📊 Local Runway & Bankruptcy Risk Analysis
Your current risk level is **${riskLevel}** (${riskColor === 'red' ? '🚨' : riskColor === 'orange' ? '⚠️' : '✅'}).

* **Liquid Cash Balance**: ${formatVal(balance, symbol)}
* **Current Monthly Burn Rate**: ${formatVal(burnRate, symbol)}
* **Savings Runway**: **${runwayMonths.toFixed(1)} months**
* **Monthly Savings Rate**: ${savingsRate >= 0 ? '+' : ''}${formatVal(savingsRate, symbol)}/month

**Actionable Advice:**
${advice}
`;
  }
  
  if (msgLower.includes('goal') || msgLower.includes('save') || msgLower.includes('going out') || msgLower.includes('trip')) {
    const gap = totalGoalRequiredSavings - savingsRate;
    const isSufficient = gap <= 0;
    
    return `### 🎯 Local Financial Goals Evaluation
Here is a breakdown of your current savings vs. targets:

${goalStatus}

* **Total Required Monthly Goal Savings**: ${formatVal(totalGoalRequiredSavings, symbol)}/month
* **Your Actual Monthly Savings Rate**: ${formatVal(savingsRate, symbol)}/month
* **Savings Margin**: ${isSufficient ? '✅ Sufficient' : '⚠️ Short by ' + formatVal(gap, symbol) + '/month'}

${isSufficient 
  ? 'Good job! Your current savings rate is high enough to satisfy all your defined financial goals on schedule.' 
  : `💡 **Tip:** To meet all your goals on time, you need to save an additional **${formatVal(gap, symbol)}** every month. Try identifying discretionary expenses (like eating out or entertainment) that can be reduced.`
}
`;
  }

  if (msgLower.includes('medical') || msgLower.includes('health') || msgLower.includes('leeway') || msgLower.includes('hospital') || msgLower.includes('medicine')) {
    const isSafe = balance >= medicalLeewayBuffer;
    return `### 🏥 Medical Spends & Leeway Analysis
Here is a private breakdown of your healthcare spending and required safety margins:

* **Current Month Medical Spend**: ${formatVal(currentMonthMedical, symbol)}
* **Historical Medical Spend**: ${formatVal(historicalMedical, symbol)}
* **Recommended Medical Leeway Buffer**: **${formatVal(medicalLeewayBuffer, symbol)}** (calculated as 3x your historical monthly average, or a flat ₹15,000 baseline)
* **Your Liquid Savings**: ${formatVal(balance, symbol)}

**Actionable Evaluation:**
${isSafe 
  ? `✅ **SAFE:** Your liquid savings of **${formatVal(balance, symbol)}** are sufficient to cover the recommended medical leeway buffer of **${formatVal(medicalLeewayBuffer, symbol)}** in case of health emergencies.`
  : `⚠️ **RISK:** Your liquid savings are below the recommended medical buffer of **${formatVal(medicalLeewayBuffer, symbol)}**. It is highly advised to earmark some cash specifically for medical leeway to prevent liquidation of assets or high-interest credit card debt.`
}
`;
  }
  
  // Default general analysis response
  return `### 👋 Yo! I'm your private finance bro
*(Ollama is offline; running built-in local logic)*

Here is a summary of your local financial data:

* **Net Worth**: ${formatVal(balance, symbol)}
* **Runway**: **${runwayMonths.toFixed(1)} months** (Monthly burn: ${formatVal(burnRate, symbol)})
* **Savings Rate**: ${savingsRate >= 0 ? 'Saving' : 'Losing'} ${formatVal(savingsRate, symbol)}/month
* **Medical Leeway**: Buffer of ${formatVal(medicalLeewayBuffer, symbol)} (Current month spent: ${formatVal(currentMonthMedical, symbol)})

#### 📌 Top Spending Areas (Last 30 Days):
${topCatsString}

#### 🎯 Active Financial Goals:
${goals.length > 0 ? `You have **${goals.length}** goals (${goals.filter(g => savingsRate >= (g.targetAmount - g.currentAmount) / 3).length} on track).` : 'No goals defined.'}

---

### ⚙️ How to connect a Local AI Model:
If you want to chat with an advanced AI model privately on this machine, follow these 3 simple steps:
1. **Download Ollama**: Get it for free at [ollama.com](https://ollama.com) and install it.
2. **Run the AI Model**: Open your terminal (Mac) or command prompt (Windows) and run:
   \`ollama run ${settings.ollamaModel}\`
3. **Keep Ollama running**: Start this app and verify the URL in Settings matches \`${settings.ollamaUrl}\`.

*(In the meantime, I am using built-in offline rules to analyze your data safely!)*`;
}

export async function POST(request: Request) {
  try {
    const { message } = await request.json();
    if (!message) {
      return NextResponse.json({ success: false, error: 'Message field is required' }, { status: 400 });
    }
    
    const settings = getSettings();
    const transactions = getTransactions();
    const goals = getGoals();
    const accounts = getAccounts();
    
    // Construct local financial context for Ollama
    const accountBalancesSum = accounts.reduce((sum, a) => sum + a.currentBalance, 0);
    const ledgerBalance = transactions.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
    const netWorth = accountBalancesSum + ledgerBalance;
    
    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);
    const recentExpense = transactions
      .filter(t => t.type === 'expense' && new Date(t.date) >= thirtyDaysAgo)
      .reduce((sum, t) => sum + t.amount, 0);
      
    const burnRate = Math.max(500, Math.max(recentExpense, settings.fixedExpenses));
    const runwayMonths = burnRate > 0 ? Math.max(0, netWorth / burnRate) : 999;
    const savingsRate = settings.monthlyIncome - burnRate;
    
    const accountsSummary = accounts.map(a => `  * ${a.institution} - ${a.name} (${a.type}): Starting Balance: ${settings.currency}${a.currentBalance.toFixed(2)}`).join('\n') || '  * No registered accounts.';
    
    // Attempt local Ollama query
    try {
      const ollamaController = new AbortController();
      const timeoutId = setTimeout(() => ollamaController.abort(), 3500); // 3.5s connection timeout
      
      const contextPrompt = `
You are a private, offline AI Personal Finance Assistant named Afloat, specialized in Indian personal finance advisory. 
The user is running this setup locally and safely. Here is their current financial context:
- Currency Symbol: ${settings.currency} (INR - Indian Rupees)
- Net Worth (Assets - Liabilities): ${settings.currency}${netWorth.toFixed(2)}
- Baseline Monthly Income: ${settings.currency}${settings.monthlyIncome.toFixed(2)}
- Fixed Monthly Expenses (Rent, bills etc): ${settings.currency}${settings.fixedExpenses.toFixed(2)}
- Actual Monthly Expenses (Last 30 days): ${settings.currency}${recentExpense.toFixed(2)}
- Current Burn Rate: ${settings.currency}${burnRate.toFixed(2)}
- Liquid Savings Runway: ${runwayMonths.toFixed(1)} months
- Monthly Savings Rate (Income - Burn Rate): ${settings.currency}${savingsRate.toFixed(2)}/month
- Registered Bank Accounts & Portfolios (UPI, Demat, FD, Gold, EPF/PPF, Credit Cards):
${accountsSummary}
- Active Financial Goals (SIP, Gold, Emergency Funds):
${goals.map(g => `  * "${g.name}": Target ${settings.currency}${g.targetAmount.toFixed(2)}, saved ${settings.currency}${g.currentAmount.toFixed(2)}, target date: ${g.targetDate}, priority: ${g.priority}`).join('\n')}
- Recent Transactions (UPI/Cash, Swiggy, Zomato, Rent, SIP):
${transactions.slice(0, 15).map(t => `  * ${t.date} | ${t.title} | ${t.category} | ${settings.currency}${t.amount.toFixed(2)} | ${t.type} | Mode: ${t.paymentMode || 'digital'}`).join('\n')}

Analyze their financial situation and answer their query: "${message}". Keep answers concise, highly strategic, realistic, encouraging, and formatted in markdown. Offer functional advice tailored to the Indian economy (e.g. tax savings under 80C like EPF/PPF, recurring SIP mutual funds, Fixed Deposits, Gold savings, and UPI burn rate discipline). Focus on bankruptcy/runway risks and timeline feasibility of goals. Never hallucinate access to their accounts; everything is input locally.
`;
      
      const ollamaResponse = await fetch(`${settings.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: settings.ollamaModel,
          messages: [
            { role: 'system', content: contextPrompt },
            { role: 'user', content: message }
          ],
          stream: false
        }),
        signal: ollamaController.signal
      });
      
      clearTimeout(timeoutId);
      
      if (ollamaResponse.ok) {
        const data = await ollamaResponse.json();
        if (data.message && data.message.content) {
          return NextResponse.json({
            success: true,
            provider: 'ollama',
            response: data.message.content
          });
        }
      }
    } catch (ollamaError) {
      // Connect failed or timed out - fall through to heuristics
      console.log('Ollama connection failed or timed out. Falling back to local offline heuristics.');
    }
    
    // Fallback to local rule-based advisor
    const localResponse = getLocalHeuristicsAnalysis(message, settings.currency);
    return NextResponse.json({
      success: true,
      provider: 'heuristics',
      response: localResponse
    });
    
  } catch (error) {
    console.error('API Advisor POST error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
