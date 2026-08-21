export type BankruptcyRisk = 'low' | 'medium' | 'high' | 'critical';

export interface RunwayCalculation {
  burnRate: number;
  runwayMonths: number;
  bankruptcyRisk: BankruptcyRisk;
  projectedDepletionDate: string | null;
  riskExplanation: string;
}

export function calculateRunway(
  netWorth: number,
  fixedExpenses: number,
  recentDiscretionaryExpenses: number,
  monthlySavingsRate: number,
  referenceDate: Date = new Date()
): RunwayCalculation {
  const burnRate = Math.max(500, fixedExpenses + recentDiscretionaryExpenses);
  const runwayMonths = burnRate > 0 ? Math.max(0, netWorth / burnRate) : 999;

  let bankruptcyRisk: BankruptcyRisk = 'low';
  let riskExplanation = '';

  if (netWorth <= 0) {
    bankruptcyRisk = 'critical';
    riskExplanation = 'Account balance is zero or overdrawn. Severe insolvency / bankruptcy risk.';
  } else if (runwayMonths < 1.0) {
    bankruptcyRisk = 'high';
    riskExplanation = 'Runway is under 1 month. At severe risk of immediate liquidity exhaustion.';
  } else if (runwayMonths < 3.0 || monthlySavingsRate < 0) {
    bankruptcyRisk = 'medium';
    riskExplanation = 'Runway is below 3 months or net cashflow is negative. Build cash buffer.';
  } else {
    bankruptcyRisk = 'low';
    riskExplanation = 'Healthy liquid reserves exceeding 3-6 months with positive savings trajectory.';
  }

  let projectedDepletionDate: string | null = null;
  if (runwayMonths < 99 && runwayMonths > 0) {
    const depDate = new Date(referenceDate);
    depDate.setDate(depDate.getDate() + Math.round(runwayMonths * 30.44));
    projectedDepletionDate = depDate.toISOString().split('T')[0];
  }

  return {
    burnRate,
    runwayMonths,
    bankruptcyRisk,
    projectedDepletionDate,
    riskExplanation,
  };
}
