import { useState } from 'react';
import { useEmployees } from '../../../hooks/useEmployeesQuery';
import { API_URL, readError } from '../../../utils/api';
import { Slot, DraftAssignment, AutofillDraft, AutofillOptions, SaveResult } from './types';

export function useAutofill() {
  // shared cache, same one the employees page fills
  const { data: employees = [] } = useEmployees();
  const [draft, setDraft] = useState<AutofillDraft | null>(null);
  const [rows, setRows] = useState<DraftAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<SaveResult | null>(null);

  const generate = async (slots: Slot[], options: AutofillOptions) => {
    setError('');
    setSaveResult(null);
    if (slots.length === 0) {
      setError('No slots to fill. Pick at least one weekday and one shift.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/shifts/autofill`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slots, options })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(readError(data, 'Failed to generate draft'));
      setDraft(data);
      setRows(data.assignments);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setDraft(null);
    } finally {
      setLoading(false);
    }
  };

  const generateFromForecast = async (options: AutofillOptions) => {
    setError('');
    setSaveResult(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/forecast/draft`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(readError(data, 'Failed to build a draft from the forecast'));
      setDraft(data);
      setRows(data.assignments);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setDraft(null);
    } finally {
      setLoading(false);
    }
  };

  // swapping the employee on a row pulls that person's email and company so the
  // shift still saves with the contact fields the api requires. an empty name
  // (Skip) clears the row.
  const changeEmployee = (index: number, name: string) => {
    setRows(prev => {
      const next = [...prev];
      const emp = employees.find(e => e.name === name);
      next[index] = {
        ...next[index],
        employee: name,
        email: emp?.email || '',
        company: emp?.company || ''
      };
      return next;
    });
  };

  const removeRow = (index: number) => {
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  const save = async () => {
    const keep = rows.filter(r => r.employee && r.email && r.company);
    if (keep.length === 0) return;

    setSaving(true);
    let created = 0;
    const failures: string[] = [];

    for (const row of keep) {
      try {
        const res = await fetch(`${API_URL}/shifts`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: row.employee,
            time: row.time,
            timeEnd: row.timeEnd,
            date: row.date,
            email: row.email,
            company: row.company,
            priority: 'medium',
            notes: 'Created by autofill'
          })
        });
        if (res.ok) {
          created += 1;
        } else {
          const body = await res.json().catch(() => null);
          failures.push(`${row.employee} ${row.date}: ${readError(body, String(res.status))}`);
        }
      } catch {
        failures.push(`${row.employee} ${row.date}: request failed`);
      }
    }

    setSaveResult({ created, failures });
    setSaving(false);
  };

  return {
    employees,
    draft,
    rows,
    loading,
    error,
    saving,
    saveResult,
    generate,
    generateFromForecast,
    changeEmployee,
    removeRow,
    save
  };
}
