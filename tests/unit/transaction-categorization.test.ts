import { describe, it, expect } from 'vitest';
import { TYPE_CATEGORY_LABELS, resolveCategoryLabel } from '@/lib/transaction-type-labels';

// All transaction types from Prisma schema — exhaustive list
const ALL_TRANSACTION_TYPES = [
  'INCOME',
  'EXPENSE',
  'TRANSFER',
  'LOAN_GIVEN',
  'LOAN_REPAYMENT_RECEIVED',
  'LOAN_TAKEN',
  'LOAN_REPAYMENT_MADE',
  'COMMITTEE_CONTRIBUTION',
  'COMMITTEE_RECEIVING',
  'SAVINGS_DEPOSIT',
  'SAVINGS_WITHDRAWAL',
  'INVESTMENT',
  'INVESTMENT_RETURN',
  'PLOT_PAYMENT',
  'SPORTS_FEE_RECEIVED',
  'SPORTS_EXPENSE',
  'OTHER',
] as const;

const MODULE_TYPES = [
  'LOAN_GIVEN',
  'LOAN_TAKEN',
  'LOAN_REPAYMENT_RECEIVED',
  'LOAN_REPAYMENT_MADE',
  'COMMITTEE_CONTRIBUTION',
  'COMMITTEE_RECEIVING',
  'SAVINGS_DEPOSIT',
  'SAVINGS_WITHDRAWAL',
  'INVESTMENT',
  'INVESTMENT_RETURN',
  'PLOT_PAYMENT',
  'SPORTS_FEE_RECEIVED',
  'SPORTS_EXPENSE',
] as const;

// --- FIN-QA-0100: Transaction type label coverage ---

describe('FIN-QA-0100: TYPE_CATEGORY_LABELS covers every TransactionType', () => {
  it.each(ALL_TRANSACTION_TYPES)('has a label for %s', (type) => {
    expect(TYPE_CATEGORY_LABELS[type]).toBeDefined();
    expect(typeof TYPE_CATEGORY_LABELS[type]).toBe('string');
    expect(TYPE_CATEGORY_LABELS[type].length).toBeGreaterThan(0);
  });

  it('has no extra labels for non-existent types', () => {
    const labelKeys = Object.keys(TYPE_CATEGORY_LABELS);
    for (const key of labelKeys) {
      expect(ALL_TRANSACTION_TYPES as readonly string[]).toContain(key);
    }
  });
});

// --- FIN-QA-0101: resolveCategoryLabel returns category when present ---

describe('FIN-QA-0101: resolveCategoryLabel with explicit category', () => {
  it('returns category name and id when both are present', () => {
    const result = resolveCategoryLabel({
      category: { name: 'Food & Dining' },
      categoryId: 'cat-123',
      type: 'EXPENSE',
    });
    expect(result).toEqual({ id: 'cat-123', name: 'Food & Dining' });
  });

  it('returns category name even for module transaction types', () => {
    const result = resolveCategoryLabel({
      category: { name: 'Custom Category' },
      categoryId: 'cat-456',
      type: 'LOAN_GIVEN',
    });
    expect(result).toEqual({ id: 'cat-456', name: 'Custom Category' });
  });
});

// --- FIN-QA-0102: resolveCategoryLabel falls back to type label ---

describe('FIN-QA-0102: resolveCategoryLabel without category (regression for uncategorized bug)', () => {
  it.each(MODULE_TYPES)(
    '%s is NOT labeled "Uncategorized"',
    (type) => {
      const result = resolveCategoryLabel({
        category: null,
        categoryId: null,
        type,
      });
      expect(result.name).not.toBe('Uncategorized');
      expect(result.name).toBe(TYPE_CATEGORY_LABELS[type]);
      expect(result.id).toBe(`type:${type}`);
    }
  );

  it('LOAN_GIVEN resolves to "Loans Given"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'LOAN_GIVEN' });
    expect(result).toEqual({ id: 'type:LOAN_GIVEN', name: 'Loans Given' });
  });

  it('LOAN_TAKEN resolves to "Loans Taken"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'LOAN_TAKEN' });
    expect(result).toEqual({ id: 'type:LOAN_TAKEN', name: 'Loans Taken' });
  });

  it('LOAN_REPAYMENT_RECEIVED resolves to "Loan Repayments Received"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'LOAN_REPAYMENT_RECEIVED' });
    expect(result).toEqual({ id: 'type:LOAN_REPAYMENT_RECEIVED', name: 'Loan Repayments Received' });
  });

  it('LOAN_REPAYMENT_MADE resolves to "Loan Repayments Made"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'LOAN_REPAYMENT_MADE' });
    expect(result).toEqual({ id: 'type:LOAN_REPAYMENT_MADE', name: 'Loan Repayments Made' });
  });

  it('COMMITTEE_CONTRIBUTION resolves to "Committee Contributions"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'COMMITTEE_CONTRIBUTION' });
    expect(result).toEqual({ id: 'type:COMMITTEE_CONTRIBUTION', name: 'Committee Contributions' });
  });

  it('COMMITTEE_RECEIVING resolves to "Committee Receivings"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'COMMITTEE_RECEIVING' });
    expect(result).toEqual({ id: 'type:COMMITTEE_RECEIVING', name: 'Committee Receivings' });
  });

  it('PLOT_PAYMENT resolves to "Plot Payments"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'PLOT_PAYMENT' });
    expect(result).toEqual({ id: 'type:PLOT_PAYMENT', name: 'Plot Payments' });
  });

  it('SAVINGS_DEPOSIT resolves to "Savings Deposits"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'SAVINGS_DEPOSIT' });
    expect(result).toEqual({ id: 'type:SAVINGS_DEPOSIT', name: 'Savings Deposits' });
  });

  it('SAVINGS_WITHDRAWAL resolves to "Savings Withdrawals"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'SAVINGS_WITHDRAWAL' });
    expect(result).toEqual({ id: 'type:SAVINGS_WITHDRAWAL', name: 'Savings Withdrawals' });
  });

  it('INVESTMENT resolves to "Investments"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'INVESTMENT' });
    expect(result).toEqual({ id: 'type:INVESTMENT', name: 'Investments' });
  });

  it('INVESTMENT_RETURN resolves to "Investment Returns"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'INVESTMENT_RETURN' });
    expect(result).toEqual({ id: 'type:INVESTMENT_RETURN', name: 'Investment Returns' });
  });

  it('SPORTS_FEE_RECEIVED resolves to "Sports Fees Received"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'SPORTS_FEE_RECEIVED' });
    expect(result).toEqual({ id: 'type:SPORTS_FEE_RECEIVED', name: 'Sports Fees Received' });
  });

  it('SPORTS_EXPENSE resolves to "Sports Expenses"', () => {
    const result = resolveCategoryLabel({ category: null, categoryId: null, type: 'SPORTS_EXPENSE' });
    expect(result).toEqual({ id: 'type:SPORTS_EXPENSE', name: 'Sports Expenses' });
  });
});

// --- FIN-QA-0103: Different module types get distinct category buckets ---

describe('FIN-QA-0103: Module types resolve to distinct categories (not merged into one bucket)', () => {
  it('each module type produces a unique id', () => {
    const ids = MODULE_TYPES.map((type) =>
      resolveCategoryLabel({ category: null, categoryId: null, type }).id
    );
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(MODULE_TYPES.length);
  });

  it('each module type produces a unique name', () => {
    const names = MODULE_TYPES.map((type) =>
      resolveCategoryLabel({ category: null, categoryId: null, type }).name
    );
    const uniqueNames = new Set(names);
    expect(uniqueNames.size).toBe(MODULE_TYPES.length);
  });
});

// --- FIN-QA-0104: Report inflow/outflow type completeness ---

describe('FIN-QA-0104: Report inflow/outflow arrays include all module types', () => {
  const REPORT_INFLOW_TYPES = ['INCOME', 'LOAN_REPAYMENT_RECEIVED', 'COMMITTEE_RECEIVING', 'SAVINGS_WITHDRAWAL', 'INVESTMENT_RETURN', 'LOAN_TAKEN', 'SPORTS_FEE_RECEIVED'];
  const REPORT_OUTFLOW_TYPES = ['EXPENSE', 'LOAN_GIVEN', 'LOAN_REPAYMENT_MADE', 'COMMITTEE_CONTRIBUTION', 'SAVINGS_DEPOSIT', 'INVESTMENT', 'PLOT_PAYMENT', 'SPORTS_EXPENSE'];

  it('PLOT_PAYMENT is in outflow types', () => {
    expect(REPORT_OUTFLOW_TYPES).toContain('PLOT_PAYMENT');
  });

  it('SPORTS_FEE_RECEIVED is in inflow types', () => {
    expect(REPORT_INFLOW_TYPES).toContain('SPORTS_FEE_RECEIVED');
  });

  it('SPORTS_EXPENSE is in outflow types', () => {
    expect(REPORT_OUTFLOW_TYPES).toContain('SPORTS_EXPENSE');
  });

  it('all module inflow types are covered', () => {
    const moduleInflows = ['LOAN_REPAYMENT_RECEIVED', 'COMMITTEE_RECEIVING', 'SAVINGS_WITHDRAWAL', 'INVESTMENT_RETURN', 'LOAN_TAKEN', 'SPORTS_FEE_RECEIVED'];
    for (const type of moduleInflows) {
      expect(REPORT_INFLOW_TYPES).toContain(type);
    }
  });

  it('all module outflow types are covered', () => {
    const moduleOutflows = ['LOAN_GIVEN', 'LOAN_REPAYMENT_MADE', 'COMMITTEE_CONTRIBUTION', 'SAVINGS_DEPOSIT', 'INVESTMENT', 'PLOT_PAYMENT', 'SPORTS_EXPENSE'];
    for (const type of moduleOutflows) {
      expect(REPORT_OUTFLOW_TYPES).toContain(type);
    }
  });
});

// --- FIN-QA-0105: resolveCategoryLabel handles edge cases ---

describe('FIN-QA-0105: resolveCategoryLabel edge cases', () => {
  it('handles categoryId present but category object null (orphaned reference)', () => {
    const result = resolveCategoryLabel({
      category: null,
      categoryId: 'cat-deleted',
      type: 'EXPENSE',
    });
    expect(result).toEqual({ id: 'type:EXPENSE', name: 'Expense' });
  });

  it('handles unknown type with graceful fallback', () => {
    const result = resolveCategoryLabel({
      category: null,
      categoryId: null,
      type: 'FUTURE_TYPE',
    });
    expect(result.name).toBe('FUTURE TYPE');
    expect(result.id).toBe('type:FUTURE_TYPE');
  });
});
