import { IFinancialRule, RuleResult } from '../types';
import { FinancialHealthMetrics } from '../../types';

export class HighBurnRateRule implements IFinancialRule {
  public id = 'RULE_HIGH_BURN_RATE';
  public name = 'Discretionary Burn Rate Acceleration Rule';
  public description = 'Flags when discretionary spending accounts for an excessive percentage of total income';

  public evaluate(metrics: FinancialHealthMetrics): RuleResult | null {
    if (metrics.monthlyIncome <= 0) return null;

    const discretionaryRatio = metrics.recent30DayExpenses / metrics.monthlyIncome;

    if (discretionaryRatio > 0.45) {
      return {
        ruleId: this.id,
        ruleName: this.name,
        severity: 'warning',
        title: 'High Discretionary Spending Share',
        description: `Discretionary spending over the last 30 days (${metrics.currency}${metrics.recent30DayExpenses.toFixed(2)}) consumed ${(discretionaryRatio * 100).toFixed(0)}% of your monthly income.`,
        recommendation: 'Target keeping flexible discretionary expenses under 30% of net income to maximize long-term wealth accumulation.',
        data: { discretionaryRatio },
      };
    }

    return null;
  }
}
