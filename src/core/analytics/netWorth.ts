import { Transaction, Account } from '../types';

export interface NetWorthCalculation {
  netWorth: number;
  liquidCash: number;
  creditDebt: number;
  accountsSummary: Array<{
    institution: string;
    name: string;
    type: string;
    balance: number;
  }>;
}

export function calculateNetWorth(accounts: Account[], transactions: Transaction[]): NetWorthCalculation {
  let liquidCash = 0;
  let creditDebt = 0;

  const accountsSummary = accounts.map(acc => {
    const accLedger = transactions
      .filter(t => t.accountId === acc.id)
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
    const balance = acc.currentBalance + accLedger;

    if (acc.type === 'credit_card' && balance < 0) {
      creditDebt += Math.abs(balance);
    } else if (acc.type !== 'credit_card') {
      liquidCash += balance;
    }

    return {
      institution: acc.institution,
      name: acc.name,
      type: acc.type,
      balance,
    };
  });

  const unlinkedLedger = transactions
    .filter(t => !t.accountId)
    .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

  liquidCash += unlinkedLedger;
  const netWorth = liquidCash - creditDebt;

  return {
    netWorth,
    liquidCash,
    creditDebt,
    accountsSummary,
  };
}
