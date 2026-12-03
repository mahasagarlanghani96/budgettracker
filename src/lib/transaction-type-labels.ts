import type { TransactionType } from '@prisma/client';

export const TYPE_CATEGORY_LABELS: Record<string, string> = {
  INCOME: 'Income',
  EXPENSE: 'Expense',
  LOAN_GIVEN: 'Loans Given',
  LOAN_TAKEN: 'Loans Taken',
  LOAN_REPAYMENT_RECEIVED: 'Loan Repayments Received',
  LOAN_REPAYMENT_MADE: 'Loan Repayments Made',
  COMMITTEE_CONTRIBUTION: 'Committee Contributions',
  COMMITTEE_RECEIVING: 'Committee Receivings',
  SAVINGS_DEPOSIT: 'Savings Deposits',
  SAVINGS_WITHDRAWAL: 'Savings Withdrawals',
  INVESTMENT: 'Investments',
  INVESTMENT_RETURN: 'Investment Returns',
  PLOT_PAYMENT: 'Plot Payments',
  SPORTS_FEE_RECEIVED: 'Sports Fees Received',
  SPORTS_EXPENSE: 'Sports Expenses',
  TRANSFER: 'Transfers',
  OTHER: 'Other',
};

export function resolveCategoryLabel(
  tx: { category?: { name: string } | null; categoryId: string | null; type: string }
): { id: string; name: string } {
  if (tx.categoryId && tx.category) {
    return { id: tx.categoryId, name: tx.category.name };
  }
  return {
    id: `type:${tx.type}`,
    name: TYPE_CATEGORY_LABELS[tx.type] || tx.type.replace(/_/g, ' '),
  };
}
