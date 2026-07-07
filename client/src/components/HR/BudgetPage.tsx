import React, { useState, useEffect, useCallback } from 'react';
import { PiggyBank, RefreshCw } from 'lucide-react';
import { apiGet, apiPost } from '../../utils/api';

interface BudgetRow {
  _id: string | null;
  department: string;
  period: string;
  budgetAmount: number;
  actual: number;
  remaining: number;
  headcount: number;
  overBudget: boolean;
  usedPercent: number;
}

function money(n: number) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function BudgetPage() {
  const [period, setPeriod] = useState(new Date().toISOString().slice(0, 7));
  const [rows, setRows] = useState<BudgetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingDept, setSavingDept] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = (await apiGet(`/budgets?period=${period}`)) as BudgetRow[];
      setRows(data);
      // seed the editable inputs with what's already set
      const seed: Record<string, string> = {};
      data.forEach((r) => { seed[r.department] = r.budgetAmount ? String(r.budgetAmount) : ''; });
      setDrafts(seed);
    } catch (err) {
      console.error('Failed to load budgets:', err);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  const saveBudget = async (department: string) => {
    setSavingDept(department);
    try {
      await apiPost('/budgets', {
        department,
        period,
        budgetAmount: Number(drafts[department]) || 0
      });
      await load();
    } catch (err) {
      console.error('Failed to save budget:', err);
    } finally {
      setSavingDept('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <PiggyBank className="w-7 h-7 text-rose-600" />
              Department Budgets
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Set a monthly budget per department and watch it against actual labor cost
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="month"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            <button onClick={load} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-500">
          Actual spend estimates salaried staff at 1/12 of annual salary plus hourly staff at their logged hours for the month.
        </p>

        <div className="space-y-3">
          {rows.length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'No departments found. Assign a department to your employees first.'}
            </div>
          )}

          {rows.map((r) => (
            <div key={r.department} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{r.department}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{r.headcount} {r.headcount === 1 ? 'person' : 'people'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Budget $</span>
                  <input
                    type="number"
                    value={drafts[r.department] ?? ''}
                    onChange={(e) => setDrafts({ ...drafts, [r.department]: e.target.value })}
                    placeholder="0"
                    className="w-28 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                  />
                  <button
                    onClick={() => saveBudget(r.department)}
                    disabled={savingDept === r.department}
                    className="px-3 py-1.5 rounded-lg text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-gray-600 dark:text-gray-300">Spent {money(r.actual)}{r.budgetAmount ? ` of ${money(r.budgetAmount)}` : ''}</span>
                {r.budgetAmount > 0 && (
                  <span className={r.overBudget ? 'text-red-600 dark:text-red-400 font-medium' : 'text-green-600 dark:text-green-400'}>
                    {r.overBudget ? `${money(Math.abs(r.remaining))} over` : `${money(r.remaining)} left`}
                  </span>
                )}
              </div>

              {r.budgetAmount > 0 && (
                <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${r.overBudget ? 'bg-red-500' : 'bg-rose-500'}`}
                    style={{ width: `${Math.min(100, r.usedPercent)}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default BudgetPage;
