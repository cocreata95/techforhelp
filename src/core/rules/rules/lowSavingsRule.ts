import { IFinancialRule, RuleResult } from '../types';
import { FinancialHealthMetrics } from '../../types';

export class LowSavingsRule implements IFinancialRule {
  public id = 'RULE_LOW_SAVINGS';
  public name = 'Low or Negative Savings Rate Rule';
  public description = 'Triggers if monthly cash burn exceeds net income or savings rate is near zero';

  public evaluate(metrics: FinancialHealthMetrics): RuleResult | null {
    if (metrics.monthlySavingsRate < 0) {
      return {
        ruleId: this.id,
        ruleName: this.name,
        severity: 'critical',
        title: 'Negative Cash Flow Alert',
        description: `You are burning ${metrics.currency}${Math.abs(metrics.monthlySavingsRate).toFixed(2)} more each month than your income baseline.`,
        recommendation: 'Freeze all non-vital discretionary spending immediately to stop your net worth from shrinking.',
        data: { deficit: Math.abs(metrics.monthlySavingsRate) },
      };
    }

    if (metrics.monthlySavingsRate < 100 && metrics.monthlyIncome > 1000) {
      return {
        ruleId: this.id,
        ruleName: this.name,
        severity: 'warning',
        title: 'Slim Savings Buffer',
        description: `Your monthly surplus savings is only ${metrics.currency}${metrics.monthlySavingsRate.toFixed(2)}/month.`,
        recommendation: 'Look to reallocate 10% of discretionary spending into savings to build a resilient cash buffer.',
        data: { surplus: metrics.monthlySavingsRate },
      };
    }

    return null;
  }
}
