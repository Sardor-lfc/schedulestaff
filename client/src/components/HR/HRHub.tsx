import React from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  TrendingUp,
  DollarSign,
  BarChart3,
  Bell,
  PiggyBank,
  ClipboardCheck,
  Star
} from 'lucide-react';

// one landing page for the HR tools, so the navbar stays a single "HR" link
const tiles = [
  { to: '/hr/audit', icon: History, title: 'Audit Log', desc: 'Every change recorded: who, what, when, and from which IP', color: 'text-slate-600' },
  { to: '/hr/compensation', icon: DollarSign, title: 'Compensation', desc: 'Update pay and see each employee\'s full salary history', color: 'text-green-600' },
  { to: '/hr/promotions', icon: TrendingUp, title: 'Promotions', desc: 'Request, manager + HR approval, then apply the raise', color: 'text-blue-600' },
  { to: '/hr/attendance', icon: BarChart3, title: 'Attendance Analytics', desc: 'Late arrivals, average hours, absentee rate by month', color: 'text-purple-600' },
  { to: '/hr/notifications', icon: Bell, title: 'Notifications', desc: 'Birthdays, contract expiries and leave requests', color: 'text-amber-600' },
  { to: '/hr/budgets', icon: PiggyBank, title: 'Department Budgets', desc: 'Set a budget per department and track spend against it', color: 'text-rose-600' },
  { to: '/hr/onboarding', icon: ClipboardCheck, title: 'Onboarding', desc: 'A checklist to get new hires set up step by step', color: 'text-teal-600' },
  { to: '/hr/performance', icon: Star, title: 'Performance Reviews', desc: 'Log reviews and track each person\'s rating over time', color: 'text-indigo-600' }
];

function HRHub() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">HR & People</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Everything for managing your team beyond the schedule
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tiles.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.to}
                to={t.to}
                className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md hover:border-gray-300 dark:hover:border-gray-600 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-lg bg-gray-100 dark:bg-gray-700 ${t.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {t.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t.desc}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default HRHub;
