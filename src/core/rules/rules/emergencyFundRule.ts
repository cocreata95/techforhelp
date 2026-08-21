import { IFinancialRule, RuleResult } from '../types';
import { FinancialHealthMetrics } from '../../types';

export class EmergencyFundRule implements IFinancialRule {
  public id = 'RULE_EMERGENCY_FUND';
  public name = 'Emergency Liquidity Cushion Rule';
  public description = 'Evaluates liquid runway against the standard 3-to-6 month safety threshold';

  public evaluate(metrics: FinancialHealthMetrics): RuleResult | null {
    if (metrics.netWorth <= 0) {
      return {
        ruleId: this.id,
        ruleName: this.name,
        severity: 'critical',
        title: 'Zero Liquidity / Insolvent State',
        description: `Your liquid net worth is currently ${metrics.currency}${metrics.netWorth.toFixed(2)}. You have zero cash cushion.`,
        recommendation: 'Seek immediate cashflow stabilization and halt all non-essential credit usage.',
        data: { netWorth: metrics.netWorth },
      };
    }

    if (metrics.runwayMonths < 1.0) {
      return {
        ruleId: this.id,
        ruleName: this.name,
        severity: 'critical',
        title: 'Urgent Runway Depletion Hazard',
        description: `Liquid reserves will only sustain current burn rate for ${metrics.runwayMonths.toFixed(1)} months (< 30 days).`,
        recommendation: 'Prioritize building an immediate 1-month emergency buffer before making any other purchases.',
        data: { runwayMonths: metrics.runwayMonths },
      };
    }

    if (metrics.runwayMonths < 3.0) {
      return {
        ruleId: this.id,
        ruleName: this.name,
        severity: 'warning',
        title: 'Sub-Optimal Emergency Runway',
        description: `Current runway is ${metrics.runwayMonths.toFixed(1)} months. Financial advisors recommend a minimum 3-to-6 month cushion.`,
        recommendation: 'Deposit extra savings into an accessible cash reserve to protect against unforeseen disruptions.',
        data: { runwayMonths: metrics.runwayMonths },
      };
    }

    return null;
  }
}
