import React, { useState, useEffect, useCallback } from 'react';
import { Star, RefreshCw, Plus, Trash2 } from 'lucide-react';
import { apiGet, apiPost, apiDelete } from '../../utils/api';

interface Review {
  employeeId: string;
  employeeName: string;
  employeePosition?: string;
  index: number;
  reviewDate?: string;
  reviewer?: string;
  overallRating?: number;
  goals?: string[];
  achievements?: string[];
  areasForImprovement?: string[];
  nextReviewDate?: string;
}

interface Employee {
  _id: string;
  name: string;
}

// little row of stars for the overall rating
function Stars({ rating }: { rating?: number }) {
  const r = Math.round(rating || 0);
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`w-4 h-4 ${n <= r ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'}`} />
      ))}
    </span>
  );
}

function PerformancePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    employeeId: '',
    overallRating: '4',
    reviewer: '',
    achievements: '',
    areasForImprovement: '',
    goals: '',
    nextReviewDate: ''
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [emps, revs] = await Promise.all([
        apiGet('/employees') as Promise<Employee[]>,
        apiGet('/performance') as Promise<Review[]>
      ]);
      setEmployees(emps);
      setReviews(revs);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // comma separated text -> trimmed array, dropping blanks
  const toList = (text: string) => text.split(',').map((s) => s.trim()).filter(Boolean);

  const submit = async () => {
    if (!form.employeeId) return;
    setBusy(true);
    try {
      await apiPost(`/performance/${form.employeeId}`, {
        overallRating: Number(form.overallRating),
        reviewer: form.reviewer,
        achievements: toList(form.achievements),
        areasForImprovement: toList(form.areasForImprovement),
        goals: toList(form.goals),
        nextReviewDate: form.nextReviewDate || undefined
      });
      setForm({ employeeId: '', overallRating: '4', reviewer: '', achievements: '', areasForImprovement: '', goals: '', nextReviewDate: '' });
      setShowForm(false);
      await load();
    } catch (err) {
      console.error('Failed to add review:', err);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (r: Review) => {
    await apiDelete(`/performance/${r.employeeId}/${r.index}`);
    await load();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Star className="w-7 h-7 text-indigo-600" />
              Performance Reviews
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Log reviews and keep a running record of how everyone is doing
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Plus className="w-4 h-4" /> New review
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
                  <option key={e._id} value={e._id}>{e.name}</option>
                ))}
              </select>
              <select
                value={form.overallRating}
                onChange={(e) => setForm({ ...form, overallRating: e.target.value })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} / 5</option>
                ))}
              </select>
              <input
                value={form.reviewer}
                onChange={(e) => setForm({ ...form, reviewer: e.target.value })}
                placeholder="Reviewer (defaults to you)"
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <input
                type="date"
                value={form.nextReviewDate}
                onChange={(e) => setForm({ ...form, nextReviewDate: e.target.value })}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>
            <input
              value={form.achievements}
              onChange={(e) => setForm({ ...form, achievements: e.target.value })}
              placeholder="Achievements (comma separated)"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            <input
              value={form.areasForImprovement}
              onChange={(e) => setForm({ ...form, areasForImprovement: e.target.value })}
              placeholder="Areas to improve (comma separated)"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            <input
              value={form.goals}
              onChange={(e) => setForm({ ...form, goals: e.target.value })}
              placeholder="Goals (comma separated)"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
            <button
              onClick={submit}
              disabled={busy || !form.employeeId}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Save review
            </button>
          </div>
        )}

        <div className="space-y-3">
          {reviews.length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500 dark:text-gray-400">
              {loading ? 'Loading...' : 'No reviews yet'}
            </div>
          )}

          {reviews.map((r) => (
            <div key={`${r.employeeId}-${r.index}`} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900 dark:text-white">{r.employeeName}</span>
                    <Stars rating={r.overallRating} />
                    <span className="text-xs text-gray-400">
                      {r.reviewDate ? new Date(r.reviewDate).toLocaleDateString() : ''}
                      {r.reviewer ? ` · by ${r.reviewer}` : ''}
                    </span>
                  </div>
                  {r.achievements && r.achievements.length > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-300"><span className="font-medium">Wins:</span> {r.achievements.join(', ')}</p>
                  )}
                  {r.areasForImprovement && r.areasForImprovement.length > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-300"><span className="font-medium">Improve:</span> {r.areasForImprovement.join(', ')}</p>
                  )}
                  {r.goals && r.goals.length > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-300"><span className="font-medium">Goals:</span> {r.goals.join(', ')}</p>
                  )}
                  {r.nextReviewDate && (
                    <p className="text-xs text-gray-400 mt-1">Next review: {new Date(r.nextReviewDate).toLocaleDateString()}</p>
                  )}
                </div>
                <button
                  onClick={() => remove(r)}
                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PerformancePage;
