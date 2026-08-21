import { financialService } from '../core/services/FinancialService';
import { buildSystemContextPrompt, formatPromptCurrency } from '../core/prompts/contextPrompt';
import { defaultSupervisorAgent } from '../core/agents/SupervisorAgent';
import { FinancialHealthMetrics } from '../core/types';

// Re-export type for backward compatibility
export type { FinancialHealthMetrics };

// Re-export helpers
export function formatCurrency(amount: number, symbol: string): string {
  return formatPromptCurrency(amount, symbol);
}

export function computeFinancialHealth(): FinancialHealthMetrics {
  return financialService.getFinancialHealthMetrics();
}

export function buildLocalAdvisorPrompt(metrics: FinancialHealthMetrics, userMessage: string): string {
  return buildSystemContextPrompt(metrics, userMessage);
}

export function getLocalHeuristicsResponse(message: string, metrics: FinancialHealthMetrics): string {
  const dbData = financialService.getDatabaseSnapshot();
  const agentResponse = defaultSupervisorAgent.execute(message, { dbData, metrics });
  return (agentResponse as any).markdownContent || '';
}
