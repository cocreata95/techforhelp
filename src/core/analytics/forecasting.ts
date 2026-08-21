import { GoalStatus } from '../types';

export interface PurchaseSimulationResult {
  simulatedExpense: number;
  currentNetWorth: number;
  newNetWorth: number;
  currentRunway: number;
  newRunway: number;
  runwayDeltaMonths: number;
  newRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  goalImpacts: Array<{
    goalName: string;
    delayDays: number;
    percentOfGoalBudget: number;
  }>;
}

export function simulatePurchase(
  expenseAmount: number,
  currentNetWorth: number,
  burnRate: number,
  monthlySavingsRate: number,
  goals: GoalStatus[]
): PurchaseSimulationResult {
  const newNetWorth = currentNetWorth - expenseAmount;
  const currentRunway = burnRate > 0 ? Math.max(0, currentNetWorth / burnRate) : 999;
  const newRunway = burnRate > 0 ? Math.max(0, newNetWorth / burnRate) : 0;
  const runwayDeltaMonths = currentRunway - newRunway;

  let newRiskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
  if (newNetWorth <= 0) newRiskLevel = 'critical';
  else if (newRunway < 1.0) newRiskLevel = 'high';
  else if (newRunway < 3.0) newRiskLevel = 'medium';
  else newRiskLevel = 'low';

  const goalImpacts = goals.map(goal => {
    const delayDays = monthlySavingsRate > 0 ? Math.round((expenseAmount / monthlySavingsRate) * 30.44) : 0;
    const percentOfGoalBudget = (expenseAmount / Math.max(1, goal.targetAmount)) * 100;

    return {
      goalName: goal.name,
      delayDays,
      percentOfGoalBudget: parseFloat(percentOfGoalBudget.toFixed(1)),
    };
  }).filter(g => g.percentOfGoalBudget >= 1.0 || g.delayDays > 0);

  return {
    simulatedExpense: expenseAmount,
    currentNetWorth,
    newNetWorth,
    currentRunway,
    newRunway,
    runwayDeltaMonths,
    newRiskLevel,
    goalImpacts,
  };
}
