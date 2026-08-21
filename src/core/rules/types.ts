import { FinancialHealthMetrics } from '../types';

export type RuleSeverity = 'info' | 'warning' | 'critical';

export interface RuleResult {
  ruleId: string;
  ruleName: string;
  severity: RuleSeverity;
  title: string;
  description: string;
  recommendation: string;
  data?: Record<string, any>;
}

export interface IFinancialRule {
  id: string;
  name: string;
  description: string;
  evaluate(metrics: FinancialHealthMetrics): RuleResult | null;
}
