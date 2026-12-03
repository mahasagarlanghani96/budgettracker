'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageLoading } from '@/components/ui/loading';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/modal';
import { FormField } from '@/components/forms/FormField';
import { useResourceForm } from '@/hooks/useResourceForm';
import { sportsExpenseSchema, sportsMatchFeeSchema } from '@/lib/validations/schemas';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useConfirm } from '@/hooks/use-confirm';
import { ArrowLeft, Plus, Pencil, Trash2, CheckCircle, Zap, User } from 'lucide-react';
import Link from 'next/link';
import { getSportType } from '@/lib/constants/sport-types';

interface MatchExpense {
  id: string;
  description: string;
  amount: { toString(): string };
  accountId?: string | null;
  account?: { name: string } | null;
  notes?: string | null;
}

interface MatchFee {
  id: string;
  amount: { toString(): string };
  isPaid: boolean;
  paidDate?: string | null;
  accountId?: string | null;
  account?: { name: string } | null;
  notes?: string | null;
  player: { id: string; name: string };
}

interface MatchDetail {
  id: string;
  opponent?: string | null;
  venue?: string | null;
  matchDate: string;
  notes?: string | null;
  paymentMode: string;
  totalCost?: string | null;
  perPersonCost?: string | null;
  participantCount?: number;
  organizerPerson?: { id: string; name: string } | null;
  organizerName?: string | null;
  totalExpenses: string;
  totalFees: string;
  collectedFees: string;
  pendingFees: string;
  team: { id: string; name: string; sport?: string };
  expenses: MatchExpense[];
  fees: MatchFee[];
  players: Array<{ id: string; name: string; matchFee: number }>;
}

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<Array<{ id: string; name: string }>>([]);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [editingExpense, setEditingExpense] = useState<MatchExpense | null>(null);
  const [showAddFee, setShowAddFee] = useState(false);
  const [editingFee, setEditingFee] = useState<MatchFee | null>(null);
  const [generating, setGenerating] = useState(false);
  const [markingPaidFee, setMarkingPaidFee] = useState<MatchFee | null>(null);
  const [markPaidAccountId, setMarkPaidAccountId] = useState('');
  const [markPaidIsHistorical, setMarkPaidIsHistorical] = useState(false);
  const [markPaidSaving, setMarkPaidSaving] = useState(false);
  const [expenseIsHistorical, setExpenseIsHistorical] = useState(false);
  const [editExpenseIsHistorical, setEditExpenseIsHistorical] = useState(false);
  const [addFeeIsHistorical, setAddFeeIsHistorical] = useState(false);
  const [editFeeIsHistorical, setEditFeeIsHistorical] = useState(false);
  const { confirm, ConfirmDialog } = useConfirm();

  const fetchMatch = useCallback(() => {
    fetch(`/api/sports/matches/${id}`)
      .then((r) => r.json())
      .then((res) => setMatch(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    fetchMatch();
    fetch('/api/accounts').then((r) => r.json()).then((res) => setAccounts(res.data || []));
  }, [fetchMatch]);

  // Add Expense form
  const addExpenseForm = useResourceForm({
    schema: sportsExpenseSchema,
    initial: { description: '', amount: '', accountId: '', notes: '' },
    onSubmit: (data) =>
      fetch(`/api/sports/matches/${id}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, accountId: data.accountId || null, isHistorical: expenseIsHistorical }),
      }),
    onSuccess: () => {
      setShowAddExpense(false);
      addExpenseForm.reset();
      setExpenseIsHistorical(false);
      fetchMatch();
    },
  });

  // Edit Expense form
  const editExpenseForm = useResourceForm({
    schema: sportsExpenseSchema,
    initial: { description: '', amount: '', accountId: '', notes: '' },
    onSubmit: (data) =>
      fetch(`/api/sports/matches/${id}/expenses/${editingExpense!.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, accountId: data.accountId || null, isHistorical: editExpenseIsHistorical }),
      }),
    onSuccess: () => {
      setEditingExpense(null);
      setEditExpenseIsHistorical(false);
      fetchMatch();
    },
  });

  // Add Fee form
  const addFeeForm = useResourceForm({
    schema: sportsMatchFeeSchema,
    initial: { playerId: '', amount: '', accountId: '', isPaid: false, paidDate: '', notes: '' },
    onSubmit: (data) =>
      fetch(`/api/sports/matches/${id}/fees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, accountId: data.accountId || null, paidDate: data.paidDate || null, isHistorical: addFeeIsHistorical }),
      }),
    onSuccess: () => {
      setShowAddFee(false);
      addFeeForm.reset();
      setAddFeeIsHistorical(false);
      fetchMatch();
    },
  });

  // Edit Fee form
  const editFeeForm = useResourceForm({
    schema: sportsMatchFeeSchema,
    initial: { playerId: '', amount: '', accountId: '', isPaid: false, paidDate: '', notes: '' },
    onSubmit: (data) =>
      fetch(`/api/sports/matches/${id}/fees/${editingFee!.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, accountId: data.accountId || null, paidDate: data.paidDate || null, isHistorical: editFeeIsHistorical }),
      }),
    onSuccess: () => {
      setEditingFee(null);
      setEditFeeIsHistorical(false);
      fetchMatch();
    },
  });

  function openEditExpense(expense: MatchExpense) {
    setEditingExpense(expense);
    setEditExpenseIsHistorical(false);
    editExpenseForm.setForm({
      description: expense.description,
      amount: parseFloat(expense.amount.toString()),
      accountId: expense.accountId || '',
      notes: expense.notes || '',
    });
  }

  function openEditFee(fee: MatchFee) {
    setEditingFee(fee);
    setEditFeeIsHistorical(false);
    editFeeForm.setForm({
      playerId: fee.player.id,
      amount: parseFloat(fee.amount.toString()),
      accountId: fee.accountId || '',
      isPaid: fee.isPaid,
      paidDate: fee.paidDate ? fee.paidDate.split('T')[0] : '',
      notes: fee.notes || '',
    });
  }

  async function handleDeleteExpense(expense: MatchExpense) {
    if (!(await confirm('Delete this expense? This cannot be undone.'))) return;
    const res = await fetch(`/api/sports/matches/${id}/expenses/${expense.id}`, { method: 'DELETE' });
    if (res.ok) fetchMatch();
  }

  async function handleDeleteFee(fee: MatchFee) {
    if (!(await confirm('Delete this fee record? This cannot be undone.'))) return;
    const res = await fetch(`/api/sports/matches/${id}/fees/${fee.id}`, { method: 'DELETE' });
    if (res.ok) fetchMatch();
  }

  function openMarkPaid(fee: MatchFee) {
    setMarkingPaidFee(fee);
    setMarkPaidAccountId('');
    setMarkPaidIsHistorical(false);
    setMarkPaidSaving(false);
  }

  async function handleMarkPaidSubmit() {
    if (!markingPaidFee) return;
    setMarkPaidSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await fetch(`/api/sports/matches/${id}/fees/${markingPaidFee.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: markingPaidFee.player.id,
          amount: parseFloat(markingPaidFee.amount.toString()),
          isPaid: true,
          paidDate: today,
          accountId: markPaidAccountId || null,
          isHistorical: markPaidIsHistorical,
        }),
      });
      if (res.ok) {
        setMarkingPaidFee(null);
        fetchMatch();
      } else {
        try { const d = await res.json(); alert(d.error || 'Failed to mark as paid'); }
        catch { alert('Failed to mark as paid'); }
      }
    } finally {
      setMarkPaidSaving(false);
    }
  }

  async function handleGenerateFees() {
    setGenerating(true);
    try {
      const res = await fetch(`/api/sports/matches/${id}/fees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoGenerate: true }),
      });
      if (res.ok) fetchMatch();
      else {
        try { const d = await res.json(); alert(d.error || 'Failed to generate fees'); }
        catch { alert('Failed to generate fees'); }
      }
    } finally {
      setGenerating(false);
    }
  }

  if (loading) return <PageLoading />;
  if (!match) return <div className="text-center py-12 text-[var(--text-secondary)]">Match not found</div>;

  const accountOptions = accounts.map((a) => ({ value: a.id, label: a.name }));
  const playerOptions = (match.players || []).map((p) => ({ value: p.id, label: p.name }));

  return (
    <div className="space-y-6">
      {ConfirmDialog}
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/sports">
          <Button variant="ghost" size="icon" aria-label="Back to sports">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">{match.opponent || 'Match'}</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {getSportType(match.team.sport || '').icon} {match.team.name} &middot; {formatDate(match.matchDate)}{match.venue ? ` &middot; ${match.venue}` : ''}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      {match.paymentMode === 'OTHER_PAID' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">Total Cost</p>
              <p className="text-xl font-bold tabular-nums">{formatCurrency(match.totalCost || '0')}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">My Share</p>
              <p className="text-xl font-bold tabular-nums">{formatCurrency(match.perPersonCost || '0')}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{match.participantCount || 0} participants</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">Organized By</p>
              <div className="flex items-center gap-2 mt-1">
                <User className="h-4 w-4 text-[var(--text-secondary)]" />
                <p className="text-base font-semibold">{match.organizerPerson?.name || match.organizerName || '—'}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">My Payment</p>
              <p className="text-xl font-bold tabular-nums">{formatCurrency(match.totalExpenses)}</p>
              {(() => {
                const paid = parseFloat(match.totalExpenses || '0');
                const share = parseFloat(match.perPersonCost || '0');
                return paid >= share && share > 0 ? (
                  <Badge variant="success" className="text-xs mt-1"><CheckCircle className="h-3 w-3 mr-1" />Paid</Badge>
                ) : (
                  <Badge variant="warning" className="text-xs mt-1">Pending</Badge>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">Total Expenses</p>
              <p className="text-xl font-bold tabular-nums">{formatCurrency(match.totalExpenses)}</p>
              {match.totalCost && match.perPersonCost && (
                <p className="text-xs text-[var(--text-secondary)] mt-1">Per person: {formatCurrency(match.perPersonCost)}</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">Total Fees</p>
              <p className="text-xl font-bold tabular-nums">{formatCurrency(match.totalFees)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">Collected</p>
              <p className="text-xl font-bold tabular-nums text-[var(--emerald)]">{formatCurrency(match.collectedFees)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-xs text-[var(--text-secondary)]">Pending</p>
              <p className="text-xl font-bold tabular-nums text-[var(--amber)]">{formatCurrency(match.pendingFees)}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Expenses Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{match.paymentMode === 'OTHER_PAID' ? 'My Payments' : 'Expenses'} ({match.expenses.length})</CardTitle>
            <Button size="sm" onClick={() => { addExpenseForm.reset(); setExpenseIsHistorical(false); setShowAddExpense(true); }}>
              <Plus className="h-4 w-4 mr-1" /> {match.paymentMode === 'OTHER_PAID' ? 'Record Payment' : 'Add Expense'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {match.expenses.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] text-center py-4">{match.paymentMode === 'OTHER_PAID' ? 'No payments recorded yet' : 'No expenses recorded'}</p>
          ) : (
            <>
            {/* Mobile card view */}
            <div className="divide-y divide-[var(--glass-border)] md:hidden">
              {match.expenses.map((expense) => (
                <div key={expense.id} className="py-3 first:pt-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{expense.description}</p>
                      <p className="text-sm font-medium tabular-nums mt-0.5">{formatCurrency(expense.amount.toString())}</p>
                      {expense.account?.name && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{expense.account.name}</p>}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Edit expense" onClick={() => openEditExpense(expense)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Delete expense" onClick={() => handleDeleteExpense(expense)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop table view */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {match.expenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell className="font-medium">{expense.description}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(expense.amount.toString())}</TableCell>
                      <TableCell>{expense.account?.name || '—'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Edit expense" onClick={() => openEditExpense(expense)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Delete expense" onClick={() => handleDeleteExpense(expense)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Match Fees / Participant Shares Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <CardTitle className="text-base">{match.paymentMode === 'OTHER_PAID' ? 'Participant Shares' : 'Match Fees'} ({match.fees.length})</CardTitle>
            {match.paymentMode !== 'OTHER_PAID' && (
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={handleGenerateFees} disabled={generating}>
                  <Zap className="h-4 w-4 sm:mr-1" /> <span className="hidden sm:inline">{generating ? 'Generating...' : 'Generate Fees'}</span><span className="sm:hidden">{generating ? '...' : 'Generate'}</span>
                </Button>
                <Button size="sm" onClick={() => { addFeeForm.reset(); setAddFeeIsHistorical(false); setShowAddFee(true); }}>
                  <Plus className="h-4 w-4 sm:mr-1" /> <span className="hidden sm:inline">Add Fee</span><span className="sm:hidden">Add</span>
                </Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {match.fees.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] text-center py-4">{match.paymentMode === 'OTHER_PAID' ? 'No participant shares recorded' : 'No fees recorded. Use "Generate Fees" to create fees for all players.'}</p>
          ) : (
            <>
            {/* Mobile card view */}
            <div className="divide-y divide-[var(--glass-border)] md:hidden">
              {match.fees.map((fee) => (
                <div key={fee.id} className="py-3 first:pt-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{fee.player.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-sm font-medium tabular-nums">{formatCurrency(fee.amount.toString())}</span>
                        {match.paymentMode !== 'OTHER_PAID' && (
                          <Badge variant={fee.isPaid ? 'success' : 'warning'} className="text-[10px]">{fee.isPaid ? 'Paid' : 'Pending'}</Badge>
                        )}
                      </div>
                      {fee.account?.name && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{fee.account.name}</p>}
                      {fee.paidDate && match.paymentMode !== 'OTHER_PAID' && <p className="text-xs text-[var(--text-secondary)]">Paid {formatDate(fee.paidDate)}</p>}
                    </div>
                    {match.paymentMode !== 'OTHER_PAID' && (
                      <div className="flex gap-1 shrink-0">
                        {!fee.isPaid && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Mark as paid" onClick={() => openMarkPaid(fee)}>
                            <CheckCircle className="h-3.5 w-3.5 text-[var(--emerald)]" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Edit fee" onClick={() => openEditFee(fee)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Delete fee" onClick={() => handleDeleteFee(fee)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop table view */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{match.paymentMode === 'OTHER_PAID' ? 'Participant' : 'Player'}</TableHead>
                    <TableHead className="text-right">{match.paymentMode === 'OTHER_PAID' ? 'Share' : 'Amount'}</TableHead>
                    {match.paymentMode !== 'OTHER_PAID' && (
                      <>
                        <TableHead>Status</TableHead>
                        <TableHead>Account</TableHead>
                        <TableHead>Paid Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {match.fees.map((fee) => (
                    <TableRow key={fee.id}>
                      <TableCell className="font-medium">{fee.player.name}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatCurrency(fee.amount.toString())}</TableCell>
                      {match.paymentMode !== 'OTHER_PAID' && (
                        <>
                          <TableCell>
                            <Badge variant={fee.isPaid ? 'success' : 'warning'} className="text-xs">
                              {fee.isPaid ? 'Paid' : 'Pending'}
                            </Badge>
                          </TableCell>
                          <TableCell>{fee.account?.name || '—'}</TableCell>
                          <TableCell>{fee.paidDate ? formatDate(fee.paidDate) : '—'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              {!fee.isPaid && (
                                <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Mark as paid" onClick={() => openMarkPaid(fee)}>
                                  <CheckCircle className="h-3.5 w-3.5 text-[var(--emerald)]" />
                                </Button>
                              )}
                              <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Edit fee" onClick={() => openEditFee(fee)}>
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Delete fee" onClick={() => handleDeleteFee(fee)}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Mark as Paid Dialog */}
      <Dialog open={!!markingPaidFee} onOpenChange={(open) => !open && setMarkingPaidFee(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Paid — {markingPaidFee?.player.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Amount</span>
              <span className="font-bold tabular-nums">{markingPaidFee ? formatCurrency(markingPaidFee.amount.toString()) : ''}</span>
            </div>
            <FormField label="Paid To Account" required>
              <Select
                options={accountOptions}
                value={markPaidAccountId}
                onChange={(e) => setMarkPaidAccountId(e.target.value)}
                placeholder="Select account"
              />
            </FormField>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={markPaidIsHistorical} onChange={(e) => setMarkPaidIsHistorical(e.target.checked)} />
              Historical transaction (won&apos;t affect account balance)
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setMarkingPaidFee(null)}>Cancel</Button>
              <Button onClick={handleMarkPaidSubmit} disabled={markPaidSaving || !markPaidAccountId}>
                {markPaidSaving ? 'Saving...' : 'Mark as Paid'}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Expense Modal */}
      <Dialog open={showAddExpense} onOpenChange={(open) => { setShowAddExpense(open); if (!open) { addExpenseForm.reset(); setExpenseIsHistorical(false); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Expense</DialogTitle></DialogHeader>
          <form onSubmit={addExpenseForm.handleSubmit} className="space-y-4">
            <FormField label="Description" required error={addExpenseForm.errors.description}>
              <Input value={addExpenseForm.form.description as string} onChange={(e) => addExpenseForm.setField('description', e.target.value)} placeholder="e.g., Ground rent" />
            </FormField>
            <FormField label="Amount" required error={addExpenseForm.errors.amount}>
              <Input type="number" step="0.01" value={addExpenseForm.form.amount as string | number} onChange={(e) => addExpenseForm.setField('amount', e.target.value === '' ? '' : Number(e.target.value))} />
            </FormField>
            <FormField label="Paid From Account" error={addExpenseForm.errors.accountId}>
              <Select options={accountOptions} value={addExpenseForm.form.accountId as string} onChange={(e) => addExpenseForm.setField('accountId', e.target.value)} placeholder="Select account (optional)" />
            </FormField>
            {(addExpenseForm.form.accountId as string) && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={expenseIsHistorical} onChange={(e) => setExpenseIsHistorical(e.target.checked)} />
                Historical transaction (won&apos;t affect account balance)
              </label>
            )}
            <FormField label="Notes" error={addExpenseForm.errors.notes}>
              <Textarea value={addExpenseForm.form.notes as string} onChange={(e) => addExpenseForm.setField('notes', e.target.value)} placeholder="Optional" />
            </FormField>
            {addExpenseForm.serverError && <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{addExpenseForm.serverError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddExpense(false)}>Cancel</Button>
              <Button type="submit" disabled={addExpenseForm.saving}>{addExpenseForm.saving ? 'Adding...' : 'Add Expense'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Expense Modal */}
      <Dialog open={!!editingExpense} onOpenChange={(open) => { if (!open) { setEditingExpense(null); setEditExpenseIsHistorical(false); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Expense</DialogTitle></DialogHeader>
          <form onSubmit={editExpenseForm.handleSubmit} className="space-y-4">
            <FormField label="Description" required error={editExpenseForm.errors.description}>
              <Input value={editExpenseForm.form.description as string} onChange={(e) => editExpenseForm.setField('description', e.target.value)} />
            </FormField>
            <FormField label="Amount" required error={editExpenseForm.errors.amount}>
              <Input type="number" step="0.01" value={editExpenseForm.form.amount as string | number} onChange={(e) => editExpenseForm.setField('amount', e.target.value === '' ? '' : Number(e.target.value))} />
            </FormField>
            <FormField label="Paid From Account" error={editExpenseForm.errors.accountId}>
              <Select options={accountOptions} value={editExpenseForm.form.accountId as string} onChange={(e) => editExpenseForm.setField('accountId', e.target.value)} placeholder="Select account (optional)" />
            </FormField>
            {(editExpenseForm.form.accountId as string) && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editExpenseIsHistorical} onChange={(e) => setEditExpenseIsHistorical(e.target.checked)} />
                Historical transaction (won&apos;t affect account balance)
              </label>
            )}
            <FormField label="Notes" error={editExpenseForm.errors.notes}>
              <Textarea value={editExpenseForm.form.notes as string} onChange={(e) => editExpenseForm.setField('notes', e.target.value)} placeholder="Optional" />
            </FormField>
            {editExpenseForm.serverError && <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{editExpenseForm.serverError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingExpense(null)}>Cancel</Button>
              <Button type="submit" disabled={editExpenseForm.saving}>{editExpenseForm.saving ? 'Saving...' : 'Save Changes'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Fee Modal */}
      <Dialog open={showAddFee} onOpenChange={(open) => { setShowAddFee(open); if (!open) { addFeeForm.reset(); setAddFeeIsHistorical(false); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Match Fee</DialogTitle></DialogHeader>
          <form onSubmit={addFeeForm.handleSubmit} className="space-y-4">
            <FormField label="Player" required error={addFeeForm.errors.playerId}>
              <Select options={playerOptions} value={addFeeForm.form.playerId as string} onChange={(e) => addFeeForm.setField('playerId', e.target.value)} placeholder="Select player" />
            </FormField>
            <FormField label="Amount" required error={addFeeForm.errors.amount}>
              <Input type="number" step="0.01" value={addFeeForm.form.amount as string | number} onChange={(e) => addFeeForm.setField('amount', e.target.value === '' ? '' : Number(e.target.value))} />
            </FormField>
            <FormField label="Account" error={addFeeForm.errors.accountId}>
              <Select options={accountOptions} value={addFeeForm.form.accountId as string} onChange={(e) => addFeeForm.setField('accountId', e.target.value)} placeholder="Select account (optional)" />
            </FormField>
            <FormField label="Paid">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={addFeeForm.form.isPaid as boolean} onChange={(e) => addFeeForm.setField('isPaid', e.target.checked)} />
                Mark as paid
              </label>
            </FormField>
            {Boolean(addFeeForm.form.isPaid) && (
              <>
                <FormField label="Paid Date" error={addFeeForm.errors.paidDate}>
                  <Input type="date" value={addFeeForm.form.paidDate as string} onChange={(e) => addFeeForm.setField('paidDate', e.target.value)} />
                </FormField>
                {(addFeeForm.form.accountId as string) && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={addFeeIsHistorical} onChange={(e) => setAddFeeIsHistorical(e.target.checked)} />
                    Historical transaction (won&apos;t affect account balance)
                  </label>
                )}
              </>
            )}
            <FormField label="Notes" error={addFeeForm.errors.notes}>
              <Textarea value={addFeeForm.form.notes as string} onChange={(e) => addFeeForm.setField('notes', e.target.value)} placeholder="Optional" />
            </FormField>
            {addFeeForm.serverError && <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{addFeeForm.serverError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddFee(false)}>Cancel</Button>
              <Button type="submit" disabled={addFeeForm.saving}>{addFeeForm.saving ? 'Adding...' : 'Add Fee'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Fee Modal */}
      <Dialog open={!!editingFee} onOpenChange={(open) => { if (!open) { setEditingFee(null); setEditFeeIsHistorical(false); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Match Fee</DialogTitle></DialogHeader>
          <form onSubmit={editFeeForm.handleSubmit} className="space-y-4">
            <FormField label="Player" required error={editFeeForm.errors.playerId}>
              <Select options={playerOptions} value={editFeeForm.form.playerId as string} onChange={(e) => editFeeForm.setField('playerId', e.target.value)} placeholder="Select player" />
            </FormField>
            <FormField label="Amount" required error={editFeeForm.errors.amount}>
              <Input type="number" step="0.01" value={editFeeForm.form.amount as string | number} onChange={(e) => editFeeForm.setField('amount', e.target.value === '' ? '' : Number(e.target.value))} />
            </FormField>
            <FormField label="Account" error={editFeeForm.errors.accountId}>
              <Select options={accountOptions} value={editFeeForm.form.accountId as string} onChange={(e) => editFeeForm.setField('accountId', e.target.value)} placeholder="Select account (optional)" />
            </FormField>
            <FormField label="Paid">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editFeeForm.form.isPaid as boolean} onChange={(e) => editFeeForm.setField('isPaid', e.target.checked)} />
                Mark as paid
              </label>
            </FormField>
            {Boolean(editFeeForm.form.isPaid) && (
              <>
                <FormField label="Paid Date" error={editFeeForm.errors.paidDate}>
                  <Input type="date" value={editFeeForm.form.paidDate as string} onChange={(e) => editFeeForm.setField('paidDate', e.target.value)} />
                </FormField>
                {(editFeeForm.form.accountId as string) && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={editFeeIsHistorical} onChange={(e) => setEditFeeIsHistorical(e.target.checked)} />
                    Historical transaction (won&apos;t affect account balance)
                  </label>
                )}
              </>
            )}
            <FormField label="Notes" error={editFeeForm.errors.notes}>
              <Textarea value={editFeeForm.form.notes as string} onChange={(e) => editFeeForm.setField('notes', e.target.value)} placeholder="Optional" />
            </FormField>
            {editFeeForm.serverError && <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{editFeeForm.serverError}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingFee(null)}>Cancel</Button>
              <Button type="submit" disabled={editFeeForm.saving}>{editFeeForm.saving ? 'Saving...' : 'Save Changes'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
