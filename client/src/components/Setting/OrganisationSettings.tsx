import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Plus, X, Save, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useDashboardSettings, useSaveSettings } from '../../hooks/useSettingsQuery';
import { Skeleton } from '../ui/skeleton';

const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// the browser knows the full list on anything recent. older ones get a short
// hand-picked set plus whatever the account already saved.
function timezoneOptions(current: string) {
  const anyIntl = Intl as any;
  const all: string[] = typeof anyIntl.supportedValuesOf === 'function'
    ? anyIntl.supportedValuesOf('timeZone')
    : ['UTC', 'Europe/London', 'Europe/Berlin', 'Asia/Tashkent', 'Asia/Dubai', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Australia/Sydney'];
  return current && !all.includes(current) ? [current, ...all] : all;
}

const inputClass = 'w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white';

// a list of names with add and remove. used for positions and departments.
function NameList({ label, hint, items, onChange }: {
  label: string;
  hint: string;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const [text, setText] = useState('');

  const add = () => {
    const name = text.trim();
    if (!name) return;
    if (!items.some((item) => item.toLowerCase() === name.toLowerCase())) onChange([...items, name]);
    setText('');
  };

  return (
    <div className="space-y-3">
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white">{label}</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">{hint}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-200">
            {item}
            <button type="button" onClick={() => onChange(items.filter((i) => i !== item))} aria-label={`Remove ${item}`} className="hover:text-red-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
        {items.length === 0 && <span className="text-sm text-gray-400">Nothing yet</span>}
      </div>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Type a name and press enter"
          className={inputClass}
        />
        <button type="button" onClick={add} className="px-3 py-2 rounded-lg bg-gray-900 dark:bg-gray-600 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>
    </div>
  );
}

// forms should offer.
const OrganisationSettings = () => {
  const { data: settings, isPending } = useDashboardSettings();
  const save = useSaveSettings();

  const [timezone, setTimezone] = useState('');
  const [weekStartsOn, setWeekStartsOn] = useState(0);
  const [positions, setPositions] = useState<string[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // fill the form once the settings arrive, then it belongs to whoever is typing
  useEffect(() => {
    if (!settings) return;
    setTimezone(settings.org.timezone);
    setWeekStartsOn(settings.preferences?.weekStartsOn ?? 0);
    setPositions(settings.org.positions);
    setDepartments(settings.org.departments);
  }, [settings]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    try {
      await save.mutateAsync({
        org: { timezone, positions, departments },
        preferences: { ...(settings?.preferences || {}), weekStartsOn } as any
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save');
    }
  };

  if (isPending) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="p-6 space-y-6">
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Organisation</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400">How your business is set up. These feed the calendar, the time clock and the forms.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Time and week</CardTitle>
          <CardDescription className="text-base">The clock page stamps punches in this timezone. The calendar starts its week on this day.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Timezone</span>
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className={`${inputClass} mt-1`}>
              <option value="">Server default</option>
              {timezoneOptions(timezone).map((tz) => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Week starts on</span>
            <select value={weekStartsOn} onChange={(e) => setWeekStartsOn(Number(e.target.value))} className={`${inputClass} mt-1`}>
              {WEEK_DAYS.map((day, index) => (
                <option key={day} value={index}>{day}</option>
              ))}
            </select>
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Positions and departments</CardTitle>
          <CardDescription className="text-base">
            The names the shift and employee forms suggest. Keeping one spelling means filters, autofill and swap matching all line up.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <NameList
            label="Positions"
            hint="Roles a shift can need, e.g. Barista, Cashier, Supervisor"
            items={positions}
            onChange={setPositions}
          />
          <NameList
            label="Departments"
            hint="Groups employees belong to, e.g. Front of house, Kitchen"
            items={departments}
            onChange={setDepartments}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Overtime and breaks</CardTitle>
          <CardDescription className="text-base">
            Daily and weekly overtime, premiums and the minimum rest between shifts live with the timesheets, next to the numbers they change.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/timesheets" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
            Open pay rules on the Timesheets page
          </Link>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={save.isPending}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {save.isPending ? 'Saving...' : saved ? 'Saved' : 'Save organisation'}
        </button>
      </div>
    </form>
  );
};

export default OrganisationSettings;
