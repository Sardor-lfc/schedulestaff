import React, { useState } from 'react';
import { apiPut } from '../../utils/api';
import { PayRules } from './types';

interface Props {
  rules: PayRules;
  onSaved: () => void;
}

// every rule except the seventh day one is a plain number, so they all render the same
type NumberKey = Exclude<keyof PayRules, 'seventhDayRule'>;

// changing any of these re-costs the whole period, so the page reloads after a save
const NUMBER_FIELDS: { key: NumberKey; label: string; hint: string; step?: number }[] = [
  { key: 'dailyOvertimeAfter', label: 'Daily overtime after', hint: 'hours in a day before 1.5x. 0 turns it off' },
  { key: 'dailyDoubleAfter', label: 'Double time after', hint: 'hours in a day before 2x. 0 turns it off' },
  { key: 'weeklyOvertimeAfter', label: 'Weekly overtime after', hint: 'hours in a week before 1.5x' },
  { key: 'overtimeMultiplier', label: 'Overtime rate', hint: 'multiplier, e.g. 1.5', step: 0.1 },
  { key: 'doubleMultiplier', label: 'Double time rate', hint: 'multiplier, e.g. 2', step: 0.1 },
  { key: 'breakRequiredAfterHours', label: 'Break required after', hint: 'hours before a break is deducted anyway' },
  { key: 'breakMinutes', label: 'Break length', hint: 'minutes deducted for that break' },
  { key: 'nightPremiumPerHour', label: 'Night premium', hint: 'extra dollars an hour, 0 for none', step: 0.5 },
  { key: 'nightStartHour', label: 'Night starts at', hint: 'hour of day, 22 means 22:00' },
  { key: 'nightEndHour', label: 'Night ends at', hint: 'hour of day, 6 means 06:00' },
  { key: 'weekendPremiumPerHour', label: 'Weekend premium', hint: 'extra dollars an hour on sat/sun', step: 0.5 }
];

function PayRulesPanel({ rules, onSaved }: Props) {
  const [draft, setDraft] = useState<PayRules>(rules);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof PayRules, value: number | boolean) => {
    setDraft({ ...draft, [key]: value });
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await apiPut('/timesheets/pay-rules', draft);
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the rules');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-4">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white">Pay rules</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Every total on this page is worked out with these. Defaults are the usual 8 hour day, 40 hour week, 1.5x overtime.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {NUMBER_FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="text-sm text-gray-700 dark:text-gray-300">{field.label}</span>
            <input
              type="number"
              min={0}
              step={field.step || 1}
              value={draft[field.key]}
              onChange={(e) => set(field.key, Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            <span className="text-xs text-gray-400 dark:text-gray-500">{field.hint}</span>
          </label>
        ))}
      </div>

      <label className="flex items-start gap-2">
        <input
          type="checkbox"
          checked={draft.seventhDayRule}
          onChange={(e) => set('seventhDayRule', e.target.checked)}
          className="mt-1"
        />
        <span className="text-sm text-gray-700 dark:text-gray-300">
          Seventh day rule
          <span className="block text-xs text-gray-400 dark:text-gray-500">
            Seven days in a row: the whole seventh day is 1.5x, and 2x past the daily overtime line. California and a few
            other states require this.
          </span>
        </span>
      </label>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <button
        onClick={save}
        disabled={saving}
        className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save rules'}
      </button>
    </div>
  );
}

export default PayRulesPanel;
