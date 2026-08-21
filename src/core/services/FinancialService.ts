import { getStorageProvider } from '../storage';
import { computeAllFinancialMetrics } from '../analytics';
import { defaultRuleEngine } from '../rules';
import { defaultInsightEngine } from '../insights';
import { simulatePurchase } from '../analytics/forecasting';
import { DBData, FinancialHealthMetrics } from '../types';

export class FinancialService {
  private static instance: FinancialService;

  private constructor() {}

  public static getInstance(): FinancialService {
    if (!FinancialService.instance) {
      FinancialService.instance = new FinancialService();
    }
    return FinancialService.instance;
  }

  public getDatabaseSnapshot(): DBData {
    return getStorageProvider().load();
  }

  public getFinancialHealthMetrics(referenceDate: Date = new Date()): FinancialHealthMetrics {
    const dbData = this.getDatabaseSnapshot();
    return computeAllFinancialMetrics(dbData, referenceDate);
  }

  public evaluateRules(metrics?: FinancialHealthMetrics) {
    const m = metrics || this.getFinancialHealthMetrics();
    return defaultRuleEngine.evaluateAll(m);
  }

  public generateInsights(metrics?: FinancialHealthMetrics) {
    const dbData = this.getDatabaseSnapshot();
    const m = metrics || computeAllFinancialMetrics(dbData);
    return defaultInsightEngine.generateInsights(m, dbData);
  }

  public simulateExpense(amount: number) {
    const metrics = this.getFinancialHealthMetrics();
    return simulatePurchase(
      amount,
      metrics.netWorth,
      metrics.burnRate,
      metrics.monthlySavingsRate,
      metrics.goalsStatus
    );
  }
}

export const financialService = FinancialService.getInstance();
