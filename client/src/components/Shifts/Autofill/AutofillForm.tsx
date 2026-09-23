import React, { useState } from 'react';
import dayjs from 'dayjs';
import { Wand2, AlertTriangle, TrendingUp } from 'lucide-react';
import WeekdayPicker from './WeekdayPicker';
import ShiftTemplateList from './ShiftTemplateList';
import { buildSlots } from './autofillUtils';
import { SlotTemplate, Slot, AutofillOptions } from './types';

interface AutofillFormProps {
  loading: boolean;
  error: string;
  onGenerate: (slots: Slot[], options: AutofillOptions) => void;
  onGenerateFromForecast: (options: AutofillOptions) => void;
}

const defaultTemplate: SlotTemplate = { time: '09:00', timeEnd: '17:00', position: '', staff: 1 };

const dateClass =
  'mt-1 w-full rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-white';

const AutofillForm: React.FC<AutofillFormProps> = ({
  loading,
  error,
  onGenerate,
  onGenerateFromForecast
}) => {
  const [startDate, setStartDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(dayjs().add(6, 'day').format('YYYY-MM-DD'));
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [templates, setTemplates] = useState<SlotTemplate[]>([{ ...defaultTemplate }]);
  const [assumeAvailable, setAssumeAvailable] = useState(false);

  const toggleDay = (day: number) => {
    setSelectedDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]));
  };

  const addTemplate = () => setTemplates(prev => [...prev, { ...defaultTemplate }]);
  const removeTemplate = (index: number) => setTemplates(prev => prev.filter((_, i) => i !== index));

  const updateTemplate = (index: number, field: keyof SlotTemplate, value: string) => {
    setTemplates(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: field === 'staff' ? Number(value) : value };
      return next;
    });
  };

  const submit = () => {
    const slots = buildSlots(startDate, endDate, selectedDays, templates);
    onGenerate(slots, { assumeAvailableIfUnset: assumeAvailable });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">Auto-fill Schedule</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
          Pick the days and shifts you need covered. We suggest who works each one based on
          their availability, approved leave and weekly hours. Nothing saves until you confirm.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="text-sm">
          <span className="text-gray-700 dark:text-gray-300">Start date</span>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={dateClass} />
        </label>
        <label className="text-sm">
          <span className="text-gray-700 dark:text-gray-300">End date</span>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={dateClass} />
        </label>
      </div>

      <WeekdayPicker selected={selectedDays} onToggle={toggleDay} />

      <ShiftTemplateList
        templates={templates}
        onChange={updateTemplate}
        onAdd={addTemplate}
        onRemove={removeTemplate}
      />

      <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
        <input type="checkbox" checked={assumeAvailable} onChange={e => setAssumeAvailable(e.target.checked)} />
        Treat employees with no availability set as available anytime
      </label>

      {error && (
        <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={submit}
          disabled={loading}
          className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 disabled:opacity-50"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          {loading ? 'Building draft...' : 'Generate draft'}
        </button>

        <button
          onClick={() => onGenerateFromForecast({ assumeAvailableIfUnset: assumeAvailable })}
          disabled={loading}
          className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-all duration-200 disabled:opacity-50"
        >
          <TrendingUp className="w-4 h-4 mr-2" />
          Work the shifts out for me
        </button>
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400">
        The second button skips the days and shifts above. It forecasts next week from what your
        team actually worked, turns that into slots, and fills those instead.
      </p>
    </div>
  );
};

export default AutofillForm;
