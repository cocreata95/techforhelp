import { IFinancialRule, RuleResult } from '../types';
import { FinancialHealthMetrics } from '../../types';

export class SubscriptionIncreaseRule implements IFinancialRule {
  public id = 'RULE_SUBSCRIPTIONS_AUDIT';
  public name = 'Recurring Subscriptions & Fixed Leaks Rule';
  public description = 'Monitors total recurring subscriptions and flags high cumulative recurring drain';

  public evaluate(metrics: FinancialHealthMetrics): RuleResult | null {
    const totalRecurring = metrics.recurringBills.reduce((sum, r) => sum + r.estimatedMonthly, 0);

    if (totalRecurring > 300) {
      return {
        ruleId: this.id,
        ruleName: this.name,
        severity: 'info',
        title: 'High Cumulative Subscription Load',
        description: `You have ${metrics.recurringBills.length} recurring subscriptions totaling ~${metrics.currency}${totalRecurring.toFixed(2)}/month (${metrics.currency}${(totalRecurring * 12).toFixed(2)}/year).`,
        recommendation: 'Perform a quarterly subscription audit. Canceling 2-3 unused services can free up $500–$1,000 annually.',
        data: { totalRecurring, count: metrics.recurringBills.length },
      };
    }

    return null;
  }
}
