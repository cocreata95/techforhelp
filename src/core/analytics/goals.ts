import { FinancialGoal, GoalStatus } from '../types';

export interface GoalsAggregateEvaluation {
  goalsStatus: GoalStatus[];
  totalRequiredPerMonth: number;
  ontrackCount: number;
  underfundedCount: number;
  monthlySavingsDeficit: number;
  isFullyFunded: boolean;
}

export function evaluateGoals(
  goals: FinancialGoal[],
  monthlySavingsRate: number,
  referenceDate: Date = new Date()
): GoalsAggregateEvaluation {
  let totalRequiredPerMonth = 0;
  let ontrackCount = 0;

  const goalsStatus: GoalStatus[] = goals.map(goal => {
    const targetDate = new Date(goal.targetDate);
    const diffTime = Math.max(0, targetDate.getTime() - referenceDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const monthsRemaining = Math.max(0.1, diffDays / 30.44);

    const needed = Math.max(0, goal.targetAmount - goal.currentAmount);
    const requiredPerMonth = needed / monthsRemaining;
    totalRequiredPerMonth += requiredPerMonth;

    const isOntrack = monthlySavingsRate >= requiredPerMonth;
    if (isOntrack) ontrackCount++;

    const progressPercent = Math.min(100, Math.round((goal.currentAmount / Math.max(1, goal.targetAmount)) * 100));

    return {
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      targetDate: goal.targetDate,
      priority: goal.priority,
      monthsRemaining,
      requiredPerMonth,
      isOntrack,
      progressPercent,
    };
  });

  const underfundedCount = goals.length - ontrackCount;
  const monthlySavingsDeficit = Math.max(0, totalRequiredPerMonth - monthlySavingsRate);
  const isFullyFunded = monthlySavingsDeficit === 0;

  return {
    goalsStatus,
    totalRequiredPerMonth,
    ontrackCount,
    underfundedCount,
    monthlySavingsDeficit,
    isFullyFunded,
  };
}
