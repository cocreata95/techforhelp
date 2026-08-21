import { GoalStatus } from '../types';

export interface ScoreFactors {
  runwayPoints: number;
  savingsPoints: number;
  goalsPoints: number;
  debtPoints: number;
  totalScore: number;
}

export function calculateHealthScore(
  runwayMonths: number,
  monthlySavingsRate: number,
  goals: GoalStatus[],
  creditDebt: number,
  liquidCash: number
): ScoreFactors {
  let score = 50;

  // 1. Runway factor (up to +-25)
  let runwayPoints = 0;
  if (runwayMonths >= 6) runwayPoints = 25;
  else if (runwayMonths >= 3) runwayPoints = 15;
  else if (runwayMonths >= 1) runwayPoints = -10;
  else runwayPoints = -30;

  // 2. Savings rate factor (up to +-15)
  let savingsPoints = 0;
  if (monthlySavingsRate > 1000) savingsPoints = 15;
  else if (monthlySavingsRate > 0) savingsPoints = 10;
  else savingsPoints = -15;

  // 3. Goals achievement factor (up to +-10)
  let goalsPoints = 0;
  if (goals.length > 0) {
    const ontrackCount = goals.filter(g => g.isOntrack).length;
    goalsPoints = Math.round((ontrackCount / goals.length) * 10);
  }

  // 4. Debt-to-cash factor
  let debtPoints = 0;
  if (creditDebt > 0 && liquidCash > 0) {
    const debtRatio = creditDebt / liquidCash;
    if (debtRatio > 0.5) debtPoints = -10;
  }

  score += runwayPoints + savingsPoints + goalsPoints + debtPoints;
  const totalScore = Math.max(5, Math.min(100, score));

  return {
    runwayPoints,
    savingsPoints,
    goalsPoints,
    debtPoints,
    totalScore,
  };
}
