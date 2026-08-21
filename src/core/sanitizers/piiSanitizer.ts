import { Account, Transaction } from '../types';

export class PiiSanitizer {
  public static maskAccountNumber(accNumber?: string): string {
    if (!accNumber) return '';
    if (accNumber.length <= 4) return '****';
    return `****${accNumber.slice(-4)}`;
  }

  public static sanitizeAccounts(accounts: Account[]): Array<{ institution: string; name: string; type: string; balance: number }> {
    return accounts.map(a => ({
      institution: a.institution,
      name: a.name,
      type: a.type,
      balance: a.currentBalance,
    }));
  }

  public static sanitizeTransactions(transactions: Transaction[], limit: number = 15): Array<{ date: string; title: string; category: string; amount: number; type: string }> {
    return transactions.slice(0, limit).map(t => ({
      date: t.date,
      title: t.title.replace(/\b\d{8,}\b/g, '[REDACTED_NUM]'),
      category: t.category,
      amount: t.amount,
      type: t.type,
    }));
  }
}
