import { BaseAgent, AgentResponse } from './BaseAgent';
import { ToolExecutionContext } from '../tools/types';
import { CalculateRunwayTool } from '../tools/financialTools';
import { formatPromptCurrency } from '../prompts/contextPrompt';

export class RiskAgent extends BaseAgent {
  public readonly name = 'Risk & Insolvency Auditor Agent';
  public readonly description = 'Analyzes liquid runway, bankruptcy risk tiers, and emergency buffer adequacy';

  public canHandle(query: string): boolean {
    const q = query.toLowerCase();
    return q.includes('runway') || q.includes('bankruptcy') || q.includes('risk') || q.includes('afloat') || q.includes('depletion') || q.includes('emergency fund');
  }

  public execute(_: string, context: ToolExecutionContext): AgentResponse {
    const tool = new CalculateRunwayTool();
    const runwayResult = tool.execute({}, context);
    const symbol = context.metrics.currency;

    let riskBadge = '✅ LOW RISK';
    if (context.metrics.netWorth <= 0) riskBadge = '🚨 CRITICAL BANKRUPTCY RISK';
    else if (runwayResult.runwayMonths < 1.0) riskBadge = '🚨 HIGH RISK (< 1 Month Runway)';
    else if (runwayResult.runwayMonths < 3.0) riskBadge = '⚠️ MODERATE RISK (< 3 Months Runway)';

    const content = `### 📊 Local Runway & Bankruptcy Risk Assessment

**Current Risk Tier**: **${riskBadge}**
**Financial Health Score**: **${context.metrics.healthScore}/100**

---

| Metric | Current Value | Target Standard |
| :--- | :--- | :--- |
| **Liquid Net Worth** | **${formatPromptCurrency(context.metrics.netWorth, symbol)}** | > 3-6x monthly burn |
| **Monthly Burn Rate** | **${formatPromptCurrency(runwayResult.burnRate, symbol)}** | Fixed + low discretionary |
| **Savings Runway** | **${runwayResult.runwayMonths > 99 ? '∞' : `${runwayResult.runwayMonths.toFixed(1)} months`}** | $\ge$ 6.0 months |
| **Monthly Savings Rate** | **${context.metrics.monthlySavingsRate >= 0 ? '+' : ''}${formatPromptCurrency(context.metrics.monthlySavingsRate, symbol)}/mo** | $\ge$ 20% of income |

---

#### 💡 Actionable Recommendation:
${runwayResult.riskExplanation}
- **Immediate Optimization**: Cutting 15% of your discretionary spending (${formatPromptCurrency(context.metrics.recent30DayExpenses * 0.15, symbol)}/mo) would extend your runway by **+${((context.metrics.recent30DayExpenses * 0.15) / Math.max(1, runwayResult.burnRate) * runwayResult.runwayMonths).toFixed(1)} months**.`;

    return {
      agentName: this.name,
      markdownContent: content,
      toolsInvoked: ['calculate_runway'],
    };
  }
}
