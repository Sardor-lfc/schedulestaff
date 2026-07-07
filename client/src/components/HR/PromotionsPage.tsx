import React, { useState, useEffect, useCallback } from 'react';
import { TrendingUp, RefreshCw, Plus, Check, X } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '../../utils/api';

interface Employee {
  _id: string;
  name: string;
  position?: string;
  salary?: number;
}

interface Promotion {
  _id: string;
  employeeName: string;
  fromPosition: string;
  toPosition: string;
  fromSalary: number;
  newSalary: number;
  reason: string;
  status: 'pending' | 'manager_approved' | 'approved' | 'rejected';
  requestedByName: string;
  managerApprovedByName?: string;
  hrApprovedByName?: string;
  rejectionReason?: string;
}

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
  manager_approved: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
  approved: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
  rejected: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
};

const statusLabel: Record<string, string> = {
  pending: 'Awaiting manager',
  manager_approved: 'Awaiting HR',
  approved: 'Approved',
  rejected: 'Rejected'
};

function money(n?: number) {
  return n ? '$' + Number(n).toLocaleString('en-US') : '—';
}

function PromotionsPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ employeeId: '', toPosition: '', newSalary: '', reason: '' });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [emps, promos] = await Promise.all([
        apiGet('/employees') as Promise<Employee[]>,
        apiGet('/promotions') as Promise<Promotion[]>
      ]);
      setEmployees(emps);
      setPromotions(promos);
    } catch (err) {
      console.error('Failed to load promotions:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async () => {
    if (!form.employeeId || !form.toPosition) {
      setError('Pick an employee and enter the new position');
      return;
    }
    setError('');
    setBusy('create');
    try {
      await apiPost('/promotions', {
        employeeId: form.employeeId,
        toPosition: form.toPosition,
        newSalary: form.newSalary ? Number(form.newSalary) : undefined,
        reason: form.reason
      });
      setForm({ employeeId: '', toPosition: '', newSalary: '', reason: '' });
      setShowForm(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create request');
    } finally {
      setBusy('');
    }
  };

  const act = async (id: string, path: string) => {
    setBusy(id);
    try {
      await apiPut(`/promotions/${id}/${path}`, path === 'reject' ? { rejectionReason: 'Not approved' } : {});
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-7 h-7 text-blue-600" />
              Promotions
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Request a promotion, get manager then HR sign-off, and the raise applies automatically
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> New request
            </button>
          </div>
        </div>

        {showForm && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.employeeId}
                onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              >
                <option value="">Select an employee...</option>
                {employees.map((e) => (
                  <option key={e._id} value={e._id}>{e.name} — {e.position || 'no position'}</option>
                ))}
              </select>
              <input
                value={form.toPosition}
                onChange={(e) => setForm({ ...form, toPosition: e.target.value })}
                placeholder="New position"
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <input
                type="number"
                value={form.newSalary}
                onChange={(e) => setForm({ ...form, newSalary: e.target.value })}
                placeholder="New salary"
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <input
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Reason"
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>
            <button
              onClick={submit}
              disabled={busy === 'create'}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              Submit request
            </button>
          </div>
        )}

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="space-y-3">
          {promotions.length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'No promotion requests yet'}
            </div>
          )}

          {promotions.map((p) => (
            <div key={p._id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900 dark:text-white">{p.employeeName}</span>
                    <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${statusStyles[p.status]}`}>
                      {statusLabel[p.status]}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {p.fromPosition || '—'} <span className="text-gray-400">→</span> {p.toPosition}
                    <span className="text-gray-400 mx-2">·</span>
                    {money(p.fromSalary)} <span className="text-gray-400">→</span> {money(p.newSalary)}
                  </p>
                  {p.reason && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{p.reason}</p>}
                </div>

                {(p.status === 'pending' || p.status === 'manager_approved') && (
                  <div className="flex gap-2">
                    {p.status === 'pending' && (
                      <button
                        onClick={() => act(p._id, 'manager-approve')}
                        disabled={busy === p._id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" /> Manager OK
                      </button>
                    )}
                    {p.status === 'manager_approved' && (
                      <button
                        onClick={() => act(p._id, 'hr-approve')}
                        disabled={busy === p._id}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" /> HR approve
                      </button>
                    )}
                    <button
                      onClick={() => act(p._id, 'reject')}
                      disabled={busy === p._id}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
                    >
                      <X className="w-4 h-4" /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PromotionsPage;
