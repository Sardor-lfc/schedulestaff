import React, { useState, useEffect, useCallback } from 'react';
import { ClipboardCheck, RefreshCw, Plus } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '../../utils/api';

interface Item {
  title: string;
  category: string;
  done: boolean;
  completedAt: string | null;
}

interface Checklist {
  _id: string;
  employeeName: string;
  items: Item[];
  progress: { done: number; total: number; percent: number };
}

interface Employee {
  _id: string;
  name: string;
}

function OnboardingPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [lists, setLists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [emps, checklists] = await Promise.all([
        apiGet('/employees') as Promise<Employee[]>,
        apiGet('/onboarding') as Promise<Checklist[]>
      ]);
      setEmployees(emps);
      setLists(checklists);
    } catch (err) {
      console.error('Failed to load onboarding:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startChecklist = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      await apiPost('/onboarding', { employeeId: selected });
      setSelected('');
      await load();
    } catch (err) {
      console.error('Failed to start checklist:', err);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (list: Checklist, index: number) => {
    const done = !list.items[index].done;
    const updated = (await apiPut(`/onboarding/${list._id}/item/${index}`, { done })) as Checklist;
    setLists((all) => all.map((l) => (l._id === list._id ? updated : l)));
  };

  // employees who don't have a checklist yet, for the start dropdown
  const started = new Set(lists.map((l) => l.employeeName));
  const withoutList = employees.filter((e) => !started.has(e.name));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="w-7 h-7 text-teal-600" />
              Onboarding
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Step-by-step checklist to get new hires set up
            </p>
          </div>
          <button onClick={load} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* start a new checklist */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col sm:flex-row gap-3">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
          >
            <option value="">Start a checklist for...</option>
            {withoutList.map((e) => (
              <option key={e._id} value={e._id}>{e.name}</option>
            ))}
          </select>
          <button
            onClick={startChecklist}
            disabled={busy || !selected}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Start onboarding
          </button>
        </div>

        {/* existing checklists */}
        <div className="space-y-4">
          {lists.length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'No checklists yet'}
            </div>
          )}

          {lists.map((list) => (
            <div key={list._id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">{list.employeeName}</h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {list.progress.done}/{list.progress.total} done
                </span>
              </div>

              <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden mb-4">
                <div className="h-full rounded-full bg-teal-500" style={{ width: `${list.progress.percent}%` }} />
              </div>

              <div className="space-y-1.5">
                {list.items.map((item, i) => (
                  <label key={i} className="flex items-center gap-3 py-1.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggle(list, i)}
                      className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span className={`text-sm ${item.done ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-200'}`}>
                      {item.title}
                    </span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-400 ml-auto">
                      {item.category}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default OnboardingPage;
