import { useState } from 'react';
import dayjs from 'dayjs';
import { DollarSign, AlertTriangle, Check, Pencil } from 'lucide-react';
import { useLaborCost, useSaveWeeklyBudget } from './queries';
import { Skeleton } from '../ui/skeleton';

const money = (amount: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(amount);

function LaborCostSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Skeleton className="w-10 h-10 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <Skeleton className="h-9 w-40 mb-2" />
      <Skeleton className="h-3 w-full rounded-full mb-6" />
      <div className="space-y-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center space-x-3">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-6 flex-1 rounded-md" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

const LaborCostWidget = () => {
  const { data, isPending } = useLaborCost();
  const saveWeeklyBudget = useSaveWeeklyBudget();
  const [editing, setEditing] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  const saveBudget = async () => {
    const value = Number(budgetInput);
    if (Number.isNaN(value) || value < 0) return;

    setEditing(false);
    try {
      await saveWeeklyBudget.mutateAsync(value);
    } catch (error) {
      console.error('Failed to save budget:', error);
    }
  };

  const startEditing = () => {
    setBudgetInput(data?.budget ? String(data.budget) : '');
    setEditing(true);
  };

  if (isPending) return <LaborCostSkeleton />;
  if (!data) return null;

  const { budget, totalCost, overtimePremium, overBudget, byDay, unratedCount } = data;
  const hasBudget = budget > 0;
  const usedPercent = hasBudget ? Math.min(100, (totalCost / budget) * 100) : 0;
  const remaining = budget - totalCost;

  // color the bar by how close we are to the budget
  let barColor = 'bg-green-500';
  if (overBudget > 0) barColor = 'bg-red-500';
  else if (usedPercent >= 85) barColor = 'bg-amber-500';

  const maxDayCost = Math.max(1, ...byDay.map(d => d.cost));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <DollarSign className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Labor Cost</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Week of {dayjs(data.week.start).format('MMM D')}
            </p>
          </div>
        </div>

        {!editing ? (
          <button
            onClick={startEditing}
            className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors self-start sm:self-auto"
          >
            <Pencil className="w-4 h-4" />
            <span className="text-sm font-semibold">{hasBudget ? 'Edit budget' : 'Set budget'}</span>
          </button>
        ) : (
          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                min="0"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="Weekly budget"
                className="w-36 pl-7 pr-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <button
              onClick={saveBudget}
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Check className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-end justify-between mb-2">
        <div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{money(totalCost)}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">projected this week</div>
        </div>
        {hasBudget && (
          <div className="text-right">
            <div className="text-sm text-gray-600 dark:text-gray-400">Budget</div>
            <div className="text-lg font-semibold text-gray-900 dark:text-white">{money(budget)}</div>
          </div>
        )}
      </div>

      {hasBudget ? (
        <>
          <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
            <div className={`h-full ${barColor} transition-all duration-300`} style={{ width: `${usedPercent}%` }} />
          </div>
          {overBudget > 0 ? (
            <div className="flex items-center space-x-2 text-red-600 dark:text-red-400 text-sm font-semibold mb-6">
              <AlertTriangle className="w-4 h-4" />
              <span>{money(overBudget)} over budget</span>
            </div>
          ) : (
            <div className="text-green-600 dark:text-green-400 text-sm font-semibold mb-6">
              {money(remaining)} left in budget
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Set a weekly budget to track how close your schedule is to it.
        </p>
      )}

      {overtimePremium > 0 && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Includes {money(overtimePremium)} in overtime premium.
        </p>
      )}

      <div className="space-y-2">
        <div className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-3">
          By day
        </div>
        {byDay.length > 0 ? (
          byDay.map((day) => (
            <div key={day.date} className="flex items-center space-x-3">
              <div className="w-12 text-sm text-gray-600 dark:text-gray-400">{dayjs(day.date).format('ddd')}</div>
              <div className="flex-1 h-6 bg-gray-100 dark:bg-gray-700 rounded-md overflow-hidden">
                <div
                  className="h-full bg-blue-500 dark:bg-blue-600 rounded-md"
                  style={{ width: `${(day.cost / maxDayCost) * 100}%` }}
                />
              </div>
              <div className="w-20 text-right text-sm font-semibold text-gray-900 dark:text-white">{money(day.cost)}</div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">No shifts scheduled this week.</p>
        )}
      </div>

      {unratedCount > 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
          {unratedCount} {unratedCount === 1 ? 'employee has' : 'employees have'} no hourly rate set, so their hours aren't counted in the cost.
        </p>
      )}
    </div>
  );
};

export default LaborCostWidget;
