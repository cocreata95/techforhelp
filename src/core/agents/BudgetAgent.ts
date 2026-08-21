import { BaseAgent, AgentResponse } from './BaseAgent';
import { ToolExecutionContext } from '../tools/types';
import { AuditBudgetTool, DetectSubscriptionsTool } from '../tools/financialTools';
import { formatPromptCurrency } from '../prompts/contextPrompt';

export class BudgetAgent extends BaseAgent {
  public readonly name = 'Budget & Frugal Optimizer Agent';
  public readonly description = 'Audits category spending distributions, discretionary leaks, and 50/30/20 balance';

  public canHandle(query: string): boolean {
    const q = query.toLowerCase();
    return q.includes('spend') || q.includes('category') || q.includes('budget') || q.includes('cut') || q.includes('subscription') || q.includes('bills');
  }

  public execute(_: string, context: ToolExecutionContext): AgentResponse {
    const budgetTool = new AuditBudgetTool();
    const subTool = new DetectSubscriptionsTool();
    const budgetResult = budgetTool.execute({}, context);
    const subResult = subTool.execute({}, context);
    const symbol = context.metrics.currency;

    let catsList = budgetResult.topCategories.map(c => `- **${c.category}**: ${formatPromptCurrency(c.amount, symbol)} (${c.percentage}% of total expenses)`).join('\n');
    if (!catsList) catsList = '- No expense records available.';

    let subsList = subResult.recurringBills.map(r => `- **${r.title}** (${r.category}): ~${formatPromptCurrency(r.estimatedMonthly, symbol)}/month`).join('\n');
    if (!subsList) subsList = '- No active recurring subscriptions identified.';

    const content = `### 📌 Spending Categories & Subscription Analysis

#### 🏷️ Top Spending Categories:
${catsList}

#### 🔄 Detected Recurring Bills & Subscriptions:
${subsList}

---

#### 💡 Quick Budget Optimization Opportunities:
1. **Discretionary Tuning**: Review non-essential restaurant orders or impulse shopping to boost your monthly savings buffer.
2. **Subscription Audit**: Cancel unused streaming, gaming, or software subscriptions. Saving just ${symbol}50/month increases your annual net worth by **${symbol}600**.`;

    return {
      agentName: this.name,
      markdownContent: content,
      toolsInvoked: ['audit_budget', 'detect_subscriptions'],
    };
  }
}
