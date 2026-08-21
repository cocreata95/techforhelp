import { IFinancialTool, ToolExecutionContext } from './types';
import { calculateRunway } from '../analytics/runway';
import { calculateNetWorth } from '../analytics/netWorth';
import { detectSubscriptions } from '../analytics/subscriptions';
import { simulatePurchase } from '../analytics/forecasting';
import { evaluateGoals } from '../analytics/goals';
import { analyzeBudget } from '../analytics/budget';
import { detectAnomalies } from '../analytics/anomalies';

export class CalculateRunwayTool implements IFinancialTool<{ discretionaryCutPercent?: number }> {
  public name = 'calculate_runway';
  public description = 'Calculates liquid savings runway in months, monthly burn rate, and bankruptcy risk level';
  public parameters = {
    discretionaryCutPercent: {
      type: 'number' as const,
      description: 'Optional percentage (0-100) to simulate reducing discretionary expenses by',
      required: false,
    },
  };

  public execute(params: { discretionaryCutPercent?: number }, context: ToolExecutionContext) {
    const cut = params.discretionaryCutPercent ? (params.discretionaryCutPercent / 100) : 0;
    const adjustedExpenses = context.metrics.recent30DayExpenses * (1 - cut);
    const adjustedSavings = context.metrics.monthlyIncome - (context.metrics.fixedExpenses + adjustedExpenses);

    return calculateRunway(
      context.metrics.netWorth,
      context.metrics.fixedExpenses,
      adjustedExpenses,
      adjustedSavings
    );
  }
}

export class CalculateNetWorthTool implements IFinancialTool {
  public name = 'calculate_net_worth';
  public description = 'Aggregates all registered bank, checking, savings, investment accounts and credit card liabilities';
  public parameters = {};

  public execute(_: any, context: ToolExecutionContext) {
    return calculateNetWorth(context.dbData.accounts, context.dbData.transactions);
  }
}

export class DetectSubscriptionsTool implements IFinancialTool {
  public name = 'detect_subscriptions';
  public description = 'Scans transaction history to identify recurring monthly bills, utilities, and subscription leaks';
  public parameters = {};

  public execute(_: any, context: ToolExecutionContext) {
    return detectSubscriptions(context.dbData.transactions);
  }
}

export class SimulatePurchaseTool implements IFinancialTool<{ amount: number }> {
  public name = 'simulate_purchase';
  public description = 'Simulates the exact mathematical impact of a purchase on liquid runway and financial goals';
  public parameters = {
    amount: {
      type: 'number' as const,
      description: 'The purchase amount in dollars to simulate spending',
      required: true,
    },
  };

  public execute(params: { amount: number }, context: ToolExecutionContext) {
    return simulatePurchase(
      params.amount,
      context.metrics.netWorth,
      context.metrics.burnRate,
      context.metrics.monthlySavingsRate,
      context.metrics.goalsStatus
    );
  }
}

export class EvaluateGoalsTool implements IFinancialTool {
  public name = 'evaluate_goals';
  public description = 'Evaluates all active financial savings goals, target deadlines, and required monthly contributions';
  public parameters = {};

  public execute(_: any, context: ToolExecutionContext) {
    return evaluateGoals(context.dbData.goals, context.metrics.monthlySavingsRate);
  }
}

export class AuditBudgetTool implements IFinancialTool {
  public name = 'audit_budget';
  public description = 'Generates spending category breakdowns and 50/30/20 Needs vs Wants budget allocation ratios';
  public parameters = {};

  public execute(_: any, context: ToolExecutionContext) {
    return analyzeBudget(context.dbData.transactions, context.dbData.settings.monthlyIncome, context.dbData.settings.fixedExpenses);
  }
}

export class DetectAnomaliesTool implements IFinancialTool {
  public name = 'detect_anomalies';
  public description = 'Detects abnormal spending spikes, outlier charges, and duplicate transactions in the ledger';
  public parameters = {};

  public execute(_: any, context: ToolExecutionContext) {
    return detectAnomalies(context.dbData.transactions);
  }
}
