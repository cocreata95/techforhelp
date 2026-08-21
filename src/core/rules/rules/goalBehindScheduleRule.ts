import { IFinancialRule, RuleResult } from '../types';
import { FinancialHealthMetrics } from '../../types';

export class GoalBehindScheduleRule implements IFinancialRule {
  public id = 'RULE_GOAL_BEHIND_SCHEDULE';
  public name = 'Underfunded Financial Goals Rule';
  public description = 'Detects active goals where the required monthly contribution exceeds surplus savings';

  public evaluate(metrics: FinancialHealthMetrics): RuleResult | null {
    if (metrics.goalsStatus.length === 0) return null;

    const underfunded = metrics.goalsStatus.filter(g => !g.isOntrack);
    if (underfunded.length === 0) return null;

    const totalRequired = metrics.goalsStatus.reduce((sum, g) => sum + g.requiredPerMonth, 0);
    const deficit = Math.max(0, totalRequired - metrics.monthlySavingsRate);

    return {
      ruleId: this.id,
      ruleName: this.name,
      severity: 'warning',
      title: `${underfunded.length} Financial Goal${underfunded.length > 1 ? 's' : ''} Underfunded`,
      description: `Your current savings rate is short by ${metrics.currency}${deficit.toFixed(2)}/month to hit all deadlines on schedule.`,
      recommendation: `Either reduce discretionary expenses by ${metrics.currency}${deficit.toFixed(2)}/month or adjust goal target dates by a few months.`,
      data: { underfundedCount: underfunded.length, monthlyDeficit: deficit },
    };
  }
}
