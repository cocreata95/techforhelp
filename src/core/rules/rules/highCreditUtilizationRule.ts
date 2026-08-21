import { IFinancialRule, RuleResult } from '../types';
import { FinancialHealthMetrics } from '../../types';

export class HighCreditUtilizationRule implements IFinancialRule {
  public id = 'RULE_HIGH_CREDIT_UTILIZATION';
  public name = 'Credit Card Liability vs Liquid Cash Ratio Rule';
  public description = 'Flags when outstanding revolving credit balances approach or exceed total liquid cash';

  public evaluate(metrics: FinancialHealthMetrics): RuleResult | null {
    if (metrics.creditDebt <= 0) return null;

    if (metrics.liquidCash > 0) {
      const debtToCash = metrics.creditDebt / metrics.liquidCash;
      if (debtToCash > 0.6) {
        return {
          ruleId: this.id,
          ruleName: this.name,
          severity: debtToCash > 1.0 ? 'critical' : 'warning',
          title: debtToCash > 1.0 ? 'Credit Debt Exceeds Liquid Assets' : 'High Credit Card Liability Ratio',
          description: `You have ${metrics.currency}${metrics.creditDebt.toFixed(2)} in outstanding card debt against ${metrics.currency}${metrics.liquidCash.toFixed(2)} in liquid cash (${(debtToCash * 100).toFixed(0)}% ratio).`,
          recommendation: 'Prioritize paying down high-interest credit balances before funding low-yield savings accounts.',
          data: { creditDebt: metrics.creditDebt, liquidCash: metrics.liquidCash, debtToCash },
        };
      }
    }

    return null;
  }
}
