import { FinancialHealthMetrics, DBData } from '../types';
import { FinancialInsight } from './types';
import { defaultRuleEngine } from '../rules';
import { detectAnomalies } from '../analytics/anomalies';

export class InsightEngine {
  public generateInsights(metrics: FinancialHealthMetrics, dbData: DBData): FinancialInsight[] {
    const insights: FinancialInsight[] = [];
    const symbol = metrics.currency;

    // 1. Synthesize insights from Rule Engine
    const ruleResults = defaultRuleEngine.evaluateAll(metrics);
    ruleResults.forEach(r => {
      let category: FinancialInsight['category'] = 'spending';
      if (r.ruleId.includes('SAVINGS') || r.ruleId.includes('EMERGENCY')) category = 'runway';
      else if (r.ruleId.includes('GOAL')) category = 'goals';
      else if (r.ruleId.includes('SUBSCRIPTION')) category = 'subscriptions';
      else if (r.ruleId.includes('CREDIT')) category = 'debt';

      insights.push({
        id: `ins-${r.ruleId}-${Date.now().toString(36)}`,
        category,
        title: r.title,
        summary: r.description,
        impact: r.severity === 'critical' ? 'High financial risk' : 'Budget optimization opportunity',
        actionableStep: r.recommendation,
        priority: r.severity === 'critical' ? 'high' : r.severity === 'warning' ? 'medium' : 'low',
      });
    });

    // 2. Synthesize insights from Spending Anomalies
    const anomalies = detectAnomalies(dbData.transactions);
    anomalies.slice(0, 2).forEach((anom, idx) => {
      insights.push({
        id: `ins-anom-${idx}-${Date.now().toString(36)}`,
        category: 'anomalies',
        title: anom.reason === 'spike' ? 'Unusual Spending Spike Detected' : 'Potential Duplicate Charge',
        summary: anom.description,
        impact: `Spike in "${anom.transaction.category}" ($${anom.transaction.amount.toFixed(2)}) on ${anom.transaction.date}`,
        actionableStep: 'Review this transaction in your ledger to verify its legitimacy.',
        priority: anom.severity,
      });
    });

    // 3. Positive Milestone insight if runway and savings are healthy
    if (metrics.runwayMonths >= 6 && metrics.monthlySavingsRate > 500) {
      insights.push({
        id: `ins-healthy-${Date.now().toString(36)}`,
        category: 'runway',
        title: 'Strong Financial Foundation',
        summary: `Your emergency runway stands at a resilient ${metrics.runwayMonths.toFixed(1)} months with +${symbol}${metrics.monthlySavingsRate.toFixed(2)}/mo savings surplus.`,
        impact: 'Exceptional financial stability and bankruptcy resilience.',
        actionableStep: 'Consider directing excess surplus into long-term investments or accelerating high-priority goals.',
        priority: 'low',
      });
    }

    return insights;
  }
}

export const defaultInsightEngine = new InsightEngine();

export * from './types';
