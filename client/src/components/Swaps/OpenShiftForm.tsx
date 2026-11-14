import React, { useState } from 'react';
import { useEmployees } from '../../hooks/useEmployeesQuery';
import { usePostOpenShift } from './queries';
import { todayString } from '../../utils/localDate';
import LocationSelector from '../Shifts/FormComponents/LocationSelector';

interface Props {
  onPosted: () => void;
}

// post a shift nobody is on. the best fits get suggested straight away, same
// ranking a swap uses.
function OpenShiftForm({ onPosted }: Props) {
  const { data: employees = [] } = useEmployees();
  const postOpenShift = usePostOpenShift();
  const [form, setForm] = useState({
    date: todayString(),
    time: '09:00',
    timeEnd: '17:00',
    company: '',
    position: '',
    locationId: '',
    notes: ''
  });
  const [error, setError] = useState('');

  // no companies hook on this page, but every employee carries theirs
  const companies: string[] = [];
  const positions: string[] = [];

  for (const employee of employees) {
    if (employee.company && !companies.includes(employee.company)) {
      companies.push(employee.company);
    }
    if (employee.position && !positions.includes(employee.position)) {
      positions.push(employee.position);
    }
  }

  const set = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value });

  const post = async () => {
    if (!form.company) {
      setError('Pick which company the shift is at');
      return;
    }
    if (form.timeEnd <= form.time) {
      setError('The shift has to end after it starts');
      return;
    }

    setError('');
    try {
      await postOpenShift.mutateAsync(form);
      setForm({ ...form, position: '', locationId: '', notes: '' });
      onPosted();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not post the shift');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Post an open shift</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Nobody is on it. It goes in the pool and whoever fits best gets suggested.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="date"
          value={form.date}
          onChange={(e) => set('date', e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
        />
        <input
          type="time"
          value={form.time}
          onChange={(e) => set('time', e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
        />
        <input
          type="time"
          value={form.timeEnd}
          onChange={(e) => set('timeEnd', e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={form.company}
          onChange={(e) => set('company', e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
        >
          <option value="">Which company...</option>
          {companies.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={form.position}
          onChange={(e) => set('position', e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
        >
          <option value="">Any position</option>
          {positions.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      <LocationSelector company={form.company} value={form.locationId} onChange={(id) => set('locationId', id)} />

      <input
        type="text"
        value={form.notes}
        onChange={(e) => set('notes', e.target.value)}
        placeholder="Anything the team should know (optional)"
        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
      />

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <button
        onClick={post}
        disabled={postOpenShift.isPending}
        className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {postOpenShift.isPending ? 'Posting...' : 'Post open shift'}
      </button>
    </div>
  );
}

export default OpenShiftForm;
