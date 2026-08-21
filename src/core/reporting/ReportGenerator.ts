import { FinancialHealthMetrics, DBData } from '../types';
import { defaultRuleEngine } from '../rules';
import { formatPromptCurrency } from '../prompts/contextPrompt';

export class ReportGenerator {
  public static generateHealthReport(metrics: FinancialHealthMetrics): string {
    const symbol = metrics.currency;
    const ruleResults = defaultRuleEngine.evaluateAll(metrics);

    let report = `# 📊 Afloat Financial Health Scorecard
*Generated on ${new Date().toLocaleDateString()}*

---

### 🏆 Overall Health Score: **${metrics.healthScore}/100**
**Bankruptcy Risk Status**: **${metrics.bankruptcyRisk.toUpperCase()}**

---

### 📈 Core Metrics Summary:
| Metric | Current Value | Target Standard |
| :--- | :--- | :--- |
| **Liquid Net Worth** | **${formatPromptCurrency(metrics.netWorth, symbol)}** | > 3-6x Monthly Burn |
| **Monthly Income** | **${formatPromptCurrency(metrics.monthlyIncome, symbol)}** | Stable Baseline |
| **Total Monthly Burn** | **${formatPromptCurrency(metrics.burnRate, symbol)}** | Fixed + Controlled Discretionary |
| **Net Savings Rate** | **${metrics.monthlySavingsRate >= 0 ? '+' : ''}${formatPromptCurrency(metrics.monthlySavingsRate, symbol)}/mo** | $\ge$ 20% of Income |
| **Emergency Runway** | **${metrics.runwayMonths > 99 ? '∞' : `${metrics.runwayMonths.toFixed(1)} months`}** | $\ge$ 6.0 Months |

---

### 🚨 Active Advisory Alerts:
`;

    if (ruleResults.length === 0) {
      report += '- ✅ No active risk flags. Your financial parameters are well-balanced.\n';
    } else {
      ruleResults.forEach(r => {
        report += `- **${r.severity.toUpperCase()}**: **${r.title}** — ${r.description}\n  *Action*: ${r.recommendation}\n`;
      });
    }

    report += `\n---\n*Afloat Local Financial Intelligence OS — 100% Private & Offline*`;
    return report;
  }

  public static generateSubscriptionReport(metrics: FinancialHealthMetrics): string {
    const symbol = metrics.currency;
    let total = metrics.recurringBills.reduce((s, r) => s + r.estimatedMonthly, 0);

    let report = `# 🔄 Recurring Subscriptions & Fixed Expenses Audit
*Generated on ${new Date().toLocaleDateString()}*

**Total Active Recurring Services**: ${metrics.recurringBills.length}  
**Total Monthly Recurring Drain**: ${formatPromptCurrency(total, symbol)}/month (${formatPromptCurrency(total * 12, symbol)}/year)

---

| Service Name | Category | Est. Monthly | Frequency |
| :--- | :--- | :--- | :--- |
`;

    metrics.recurringBills.forEach(r => {
      report += `| **${r.title}** | ${r.category} | ${formatPromptCurrency(r.estimatedMonthly, symbol)} | ${r.frequency} |\n`;
    });

    report += `\n### 💡 Optimization Advice:\nReview this list quarterly. Canceling just 1 or 2 unused streaming or software subscriptions can directly boost your annual savings by **$200–$500**.\n`;
    return report;
  }
}
