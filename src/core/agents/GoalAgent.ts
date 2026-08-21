import { BaseAgent, AgentResponse } from './BaseAgent';
import { ToolExecutionContext } from '../tools/types';
import { EvaluateGoalsTool } from '../tools/financialTools';
import { formatPromptCurrency } from '../prompts/contextPrompt';

export class GoalAgent extends BaseAgent {
  public readonly name = 'Goal Navigator Agent';
  public readonly description = 'Evaluates target goal dates, required monthly savings, and timeline feasibility';

  public canHandle(query: string): boolean {
    const q = query.toLowerCase();
    return q.includes('goal') || q.includes('save') || q.includes('target') || q.includes('trip') || q.includes('vacation');
  }

  public execute(_: string, context: ToolExecutionContext): AgentResponse {
    const tool = new EvaluateGoalsTool();
    const evaluation = tool.execute({}, context);
    const symbol = context.metrics.currency;

    if (context.dbData.goals.length === 0) {
      return {
        agentName: this.name,
        markdownContent: `### 🎯 Financial Goals Planning
You do not have any active financial goals registered in Afloat yet.

**How to get started:**
1. Click **Add Goal** on your dashboard.
2. Define a target amount (e.g. \`${symbol}5,000\` for an Emergency Fund or Travel).
3. Set your target completion date.

Afloat will automatically compute your required monthly savings rate and show live feasibility status!`,
        toolsInvoked: ['evaluate_goals'],
      };
    }

    let table = '| Goal Name | Target | Saved | Deadline | Req. / Month | Status |\n| :--- | :--- | :--- | :--- | :--- | :--- |\n';
    evaluation.goalsStatus.forEach(g => {
      const status = g.isOntrack ? '✅ On Track' : '⚠️ Underfunded';
      table += `| **${g.name}** | ${formatPromptCurrency(g.targetAmount, symbol)} | ${formatPromptCurrency(g.currentAmount, symbol)} (${g.progressPercent}%) | ${g.targetDate} | ${formatPromptCurrency(g.requiredPerMonth, symbol)}/mo | ${status} |\n`;
    });

    const isSurplus = evaluation.isFullyFunded;
    const content = `### 🎯 Active Goals Feasibility Breakdown

${table}

---

- **Total Required Monthly Contribution**: **${formatPromptCurrency(evaluation.totalRequiredPerMonth, symbol)}/month**
- **Your Actual Surplus Savings Rate**: **${formatPromptCurrency(context.metrics.monthlySavingsRate, symbol)}/month**
- **Savings Margin**: **${isSurplus ? '✅ Fully Funded' : `⚠️ Deficit of ${formatPromptCurrency(evaluation.monthlySavingsDeficit, symbol)}/month`}**

${isSurplus
  ? '🎉 **Great news!** Your current monthly income and spending habits comfortably support all your defined savings goals on schedule.'
  : `💡 **Optimization Tip**: To meet all deadlines without extending dates, look to reduce discretionary spending by **${formatPromptCurrency(evaluation.monthlySavingsDeficit, symbol)}/month**.`
}`;

    return {
      agentName: this.name,
      markdownContent: content,
      toolsInvoked: ['evaluate_goals'],
    };
  }
}
