export type InsightCategory = 'runway' | 'goals' | 'spending' | 'subscriptions' | 'anomalies' | 'debt';

export interface FinancialInsight {
  id: string;
  category: InsightCategory;
  title: string;
  summary: string;
  impact: string;
  actionableStep: string;
  priority: 'high' | 'medium' | 'low';
}
