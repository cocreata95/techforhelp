import { IFinancialRule, RuleResult } from './types';
import { FinancialHealthMetrics } from '../types';
import { LowSavingsRule } from './rules/lowSavingsRule';
import { EmergencyFundRule } from './rules/emergencyFundRule';
import { HighBurnRateRule } from './rules/highBurnRateRule';
import { SubscriptionIncreaseRule } from './rules/subscriptionIncreaseRule';
import { GoalBehindScheduleRule } from './rules/goalBehindScheduleRule';
import { HighCreditUtilizationRule } from './rules/highCreditUtilizationRule';

export class RuleEngine {
  private rules: IFinancialRule[] = [];

  constructor() {
    this.registerDefaultRules();
  }

  private registerDefaultRules(): void {
    this.registerRule(new LowSavingsRule());
    this.registerRule(new EmergencyFundRule());
    this.registerRule(new HighBurnRateRule());
    this.registerRule(new SubscriptionIncreaseRule());
    this.registerRule(new GoalBehindScheduleRule());
    this.registerRule(new HighCreditUtilizationRule());
  }

  public registerRule(rule: IFinancialRule): void {
    this.rules.push(rule);
  }

  public evaluateAll(metrics: FinancialHealthMetrics): RuleResult[] {
    const results: RuleResult[] = [];

    for (const rule of this.rules) {
      try {
        const result = rule.evaluate(metrics);
        if (result) {
          results.push(result);
        }
      } catch (err) {
        console.error(`Error executing rule ${rule.id}:`, err);
      }
    }

    // Sort by severity (critical first, then warning, then info)
    const severityOrder = { critical: 0, warning: 1, info: 2 };
    return results.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
  }
}

export const defaultRuleEngine = new RuleEngine();

export * from './types';
export * from './rules/lowSavingsRule';
export * from './rules/emergencyFundRule';
export * from './rules/highBurnRateRule';
export * from './rules/subscriptionIncreaseRule';
export * from './rules/goalBehindScheduleRule';
export * from './rules/highCreditUtilizationRule';
