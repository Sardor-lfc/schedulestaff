import React, { useState, useEffect, useCallback } from 'react';
import { Smartphone, CheckCircle, XCircle, AlertTriangle, HelpCircle, RefreshCw } from 'lucide-react';
import { apiGet } from '../../utils/api';
import { SmsLog, SmsStats, LogsResponse } from './types';
import StatCard from './StatCard';
import LogsTable from './LogsTable';
import SetupGuide from './SetupGuide';

function SmsBookingPage() {
  const [activeTab, setActiveTab] = useState<'logs' | 'setup'>('logs');
  const [logs, setLogs] = useState<SmsLog[]>([]);
  const [stats, setStats] = useState<SmsStats>({ total: 0, successful: 0, failed: 0, unknownNumber: 0 });
  const [twilioConfigured, setTwilioConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [logsData, statsData, configData] = await Promise.all([
        apiGet(`/sms/logs?page=${page}&limit=20`) as Promise<LogsResponse>,
        apiGet('/sms/stats') as Promise<SmsStats>,
        apiGet('/sms/config-status') as Promise<{ configured: boolean }>
      ]);

      setLogs(logsData.logs);
      setTotalPages(logsData.totalPages);
      setStats(statsData);
      setTwilioConfigured(configData.configured);
    } catch (err) {
      console.error('Failed to load SMS data:', err);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Smartphone className="w-7 h-7 text-blue-600" />
              SMS Shift Booking
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Employees text in to book, cancel, or check shifts
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
              twilioConfigured
                ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400'
            }`}>
              {twilioConfigured ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              {twilioConfigured ? 'Twilio Connected' : 'Twilio Not Configured'}
            </div>

            <button
              onClick={fetchData}
              className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'logs'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Message Log
          </button>
          <button
            onClick={() => setActiveTab('setup')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'setup'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Setup Guide
          </button>
        </div>

        {/* stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Messages" value={stats.total} icon={<Smartphone className="w-5 h-5" />} color="blue" />
          <StatCard label="Shifts Booked" value={stats.successful} icon={<CheckCircle className="w-5 h-5" />} color="green" />
          <StatCard label="Failed" value={stats.failed} icon={<XCircle className="w-5 h-5" />} color="red" />
          <StatCard label="Unknown Numbers" value={stats.unknownNumber} icon={<HelpCircle className="w-5 h-5" />} color="yellow" />
        </div>

        {activeTab === 'logs' ? (
          <LogsTable
            logs={logs}
            loading={loading}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        ) : (
          <SetupGuide twilioConfigured={twilioConfigured} />
        )}
      </div>
    </div>
  );
}

export default SmsBookingPage;
