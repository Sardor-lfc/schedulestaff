import React, { useState, useEffect, useCallback } from 'react';
import { DollarSign, RefreshCw, ChevronDown, ChevronRight } from 'lucide-react';
import { apiGet, apiPut } from '../../utils/api';

interface Employee {
  _id: string;
  name: string;
  position?: string;
  department?: string;
  salary?: number;
  hourlyRate?: number;
}

interface SalaryChange {
  _id: string;
  field: 'salary' | 'hourlyRate';
  oldValue: number;
  newValue: number;
  reason: string;
  source: string;
  effectiveDate: string;
  changedByName: string;
}

function money(n?: number) {
  if (!n) return '—';
  return '$' + Number(n).toLocaleString('en-US');
}

function CompensationPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string>('');
  const [history, setHistory] = useState<Record<string, SalaryChange[]>>({});
  const [form, setForm] = useState({ salary: '', hourlyRate: '', reason: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const data = (await apiGet('/employees')) as Employee[];
      setEmployees(data);
    } catch (err) {
      console.error('Failed to load employees:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const openRow = async (emp: Employee) => {
    if (expanded === emp._id) {
      setExpanded('');
      return;
    }
    setExpanded(emp._id);
    setError('');
    setForm({ salary: emp.salary ? String(emp.salary) : '', hourlyRate: emp.hourlyRate ? String(emp.hourlyRate) : '', reason: '' });
    if (!history[emp._id]) {
      try {
        const rows = (await apiGet(`/salary-history/${emp._id}`)) as SalaryChange[];
        setHistory((h) => ({ ...h, [emp._id]: rows }));
      } catch (err) {
        console.error('Failed to load salary history:', err);
      }
    }
  };

  const savePay = async (emp: Employee) => {
    setError('');
    setBusy(true);
    try {
      await apiPut(`/salary-history/${emp._id}`, {
        salary: form.salary === '' ? undefined : Number(form.salary),
        hourlyRate: form.hourlyRate === '' ? undefined : Number(form.hourlyRate),
        reason: form.reason
      });
      // pull fresh history + employees so the new numbers show
      const rows = (await apiGet(`/salary-history/${emp._id}`)) as SalaryChange[];
      setHistory((h) => ({ ...h, [emp._id]: rows }));
      await loadEmployees();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update pay');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-7 h-7 text-green-600" />
              Compensation
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Update pay and see the full history of every change
            </p>
          </div>
          <button onClick={loadEmployees} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
          {employees.length === 0 && (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'No employees yet'}
            </div>
          )}

          {employees.map((emp) => (
            <div key={emp._id}>
              <button
                onClick={() => openRow(emp)}
                className="w-full flex items-center justify-between p-4 sm:px-5 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  {expanded === emp._id ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{emp.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{emp.position || 'No position'}{emp.department ? ` · ${emp.department}` : ''}</p>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold text-gray-900 dark:text-white">{money(emp.salary)}<span className="text-xs font-normal text-gray-400">/yr</span></p>
                  {emp.hourlyRate ? <p className="text-xs text-gray-500">{money(emp.hourlyRate)}/hr</p> : null}
                </div>
              </button>

              {expanded === emp._id && (
                <div className="px-4 sm:px-5 pb-5 space-y-4">
                  {/* change pay */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-gray-50 dark:bg-gray-900/40 p-3 rounded-lg">
                    <input
                      type="number"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      placeholder="Annual salary"
                      className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                    <input
                      type="number"
                      value={form.hourlyRate}
                      onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                      placeholder="Hourly rate"
                      className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                    <input
                      value={form.reason}
                      onChange={(e) => setForm({ ...form, reason: e.target.value })}
                      placeholder="Reason (optional)"
                      className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                    <button
                      onClick={() => savePay(emp)}
                      disabled={busy}
                      className="px-4 py-2 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      Update pay
                    </button>
                  </div>
                  {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

                  {/* history */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">History</h4>
                    {(history[emp._id] || []).length === 0 ? (
                      <p className="text-sm text-gray-400">No changes recorded yet</p>
                    ) : (
                      <div className="space-y-1.5">
                        {(history[emp._id] || []).map((h) => (
                          <div key={h._id} className="flex items-center justify-between text-sm py-1.5 px-3 rounded-lg bg-gray-50 dark:bg-gray-900/40">
                            <div>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {h.field === 'salary' ? 'Salary' : 'Hourly'} {money(h.oldValue)} → {money(h.newValue)}
                              </span>
                              {h.reason && <span className="text-gray-500 dark:text-gray-400 ml-2">({h.reason})</span>}
                              {h.source === 'promotion' && <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">promotion</span>}
                            </div>
                            <span className="text-xs text-gray-400">{new Date(h.effectiveDate).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CompensationPage;
