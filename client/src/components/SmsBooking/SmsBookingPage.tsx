import React, { useState, useEffect, useCallback } from 'react';
import {
  Smartphone,
  CheckCircle,
  XCircle,
  AlertTriangle,
  HelpCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Info,
  Phone,
  Clock,
  Calendar
} from 'lucide-react';
import { apiGet } from '../../utils/api';

interface SmsLog {
  _id: string;
  phoneNumber: string;
  messageBody: string;
  direction: string;
  parsedCommand: string;
  parsedDate: string;
  parsedTimeStart: string;
  parsedTimeEnd: string;
  employeeName: string;
  status: string;
  responseMessage: string;
  errorDetails: string;
  createdAt: string;
}

interface SmsStats {
  total: number;
  successful: number;
  failed: number;
  unknownNumber: number;
}

interface LogsResponse {
  logs: SmsLog[];
  total: number;
  page: number;
  totalPages: number;
}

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

        {/* content based on active tab */}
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

// ============================================================
// stat card component
// ============================================================
function StatCard({ label, value, icon, color }: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'red' | 'yellow';
}) {
  const colorMap = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <span className={`p-2 rounded-lg ${colorMap[color]}`}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    </div>
  );
}

// ============================================================
// logs table
// ============================================================
function LogsTable({ logs, loading, page, totalPages, onPageChange }: {
  logs: SmsLog[];
  loading: boolean;
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
        <RefreshCw className="w-8 h-8 text-gray-400 animate-spin mx-auto mb-3" />
        <p className="text-gray-500 dark:text-gray-400">Loading messages...</p>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-12 text-center">
        <Smartphone className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">No SMS messages yet</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
          Messages will show up here when employees text in
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* table header */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
        <div className="col-span-2">Time</div>
        <div className="col-span-2">From</div>
        <div className="col-span-1">Command</div>
        <div className="col-span-3">Message</div>
        <div className="col-span-3">Response</div>
        <div className="col-span-1">Status</div>
      </div>

      {/* rows */}
      {logs.map((log) => (
        <LogRow key={log._id} log={log} />
      ))}

      {/* pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// single log row
// ============================================================
function LogRow({ log }: { log: SmsLog }) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig: Record<string, { label: string; className: string }> = {
    success: { label: 'OK', className: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' },
    failed: { label: 'Fail', className: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' },
    unknown_number: { label: 'Unknown', className: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400' },
    parse_error: { label: 'Parse Err', className: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' },
    conflict: { label: 'Conflict', className: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' },
    info: { label: 'Info', className: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' }
  };

  const status = statusConfig[log.status] || statusConfig.failed;
  const time = new Date(log.createdAt).toLocaleString();

  return (
    <>
      <div
        onClick={() => setExpanded(!expanded)}
        className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer transition-colors"
      >
        {/* mobile layout */}
        <div className="md:hidden space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {log.employeeName || log.phoneNumber}
              </span>
            </div>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
              {status.label}
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 truncate">{log.messageBody}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{time}</p>
        </div>

        {/* desktop layout */}
        <div className="hidden md:block col-span-2 text-sm text-gray-500 dark:text-gray-400">{time}</div>
        <div className="hidden md:block col-span-2">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{log.employeeName || 'Unknown'}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{log.phoneNumber}</p>
        </div>
        <div className="hidden md:block col-span-1">
          <span className="text-xs font-mono bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded">
            {log.parsedCommand || '?'}
          </span>
        </div>
        <div className="hidden md:block col-span-3 text-sm text-gray-600 dark:text-gray-300 truncate">
          {log.messageBody}
        </div>
        <div className="hidden md:block col-span-3 text-sm text-gray-500 dark:text-gray-400 truncate">
          {log.responseMessage}
        </div>
        <div className="hidden md:block col-span-1">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.className}`}>
            {status.label}
          </span>
        </div>
      </div>

      {/* expanded details */}
      {expanded && (
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wide mb-1">Incoming Message</p>
              <p className="text-gray-900 dark:text-white">{log.messageBody}</p>
            </div>
            <div>
              <p className="text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wide mb-1">Response Sent</p>
              <p className="text-gray-900 dark:text-white whitespace-pre-line">{log.responseMessage}</p>
            </div>
          </div>

          {(log.parsedDate || log.parsedTimeStart) && (
            <div className="flex flex-wrap gap-3 text-sm">
              {log.parsedDate && (
                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                  <Calendar className="w-3.5 h-3.5" /> {log.parsedDate}
                </span>
              )}
              {log.parsedTimeStart && (
                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                  <Clock className="w-3.5 h-3.5" /> {log.parsedTimeStart} - {log.parsedTimeEnd}
                </span>
              )}
            </div>
          )}

          {log.errorDetails && (
            <p className="text-sm text-red-600 dark:text-red-400">{log.errorDetails}</p>
          )}
        </div>
      )}
    </>
  );
}

// ============================================================
// setup guide tab
// ============================================================
function SetupGuide({ twilioConfigured }: { twilioConfigured: boolean }) {
  return (
    <div className="space-y-6">
      {/* connection status */}
      <div className={`rounded-xl p-5 border ${
        twilioConfigured
          ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
          : 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800'
      }`}>
        <div className="flex items-start gap-3">
          {twilioConfigured
            ? <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400 mt-0.5" />
            : <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400 mt-0.5" />
          }
          <div>
            <h3 className={`font-semibold ${
              twilioConfigured
                ? 'text-green-800 dark:text-green-300'
                : 'text-yellow-800 dark:text-yellow-300'
            }`}>
              {twilioConfigured ? 'Twilio is connected and ready' : 'Twilio needs to be configured'}
            </h3>
            <p className={`text-sm mt-1 ${
              twilioConfigured
                ? 'text-green-700 dark:text-green-400'
                : 'text-yellow-700 dark:text-yellow-400'
            }`}>
              {twilioConfigured
                ? 'SMS shift booking is active. Employees can text your Twilio number to book shifts.'
                : 'Follow the steps below to set up SMS shift booking.'
              }
            </p>
          </div>
        </div>
      </div>

      {/* step by step guide */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Setup Steps</h2>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
          <SetupStep
            number={1}
            title="Create a Twilio Account"
            description="Go to twilio.com and sign up for a free account. You get trial credits to test with."
          />
          <SetupStep
            number={2}
            title="Get a Phone Number"
            description='In Twilio console, go to Phone Numbers and buy a number with SMS capability. This is the number employees will text.'
          />
          <SetupStep
            number={3}
            title="Copy Your Credentials"
            description="From the Twilio dashboard, grab your Account SID and Auth Token. Add them to your .env file along with the phone number you bought."
          >
            <div className="mt-3 bg-gray-900 dark:bg-gray-950 rounded-lg p-4 font-mono text-sm text-gray-100 overflow-x-auto">
              <p>TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx</p>
              <p>TWILIO_AUTH_TOKEN=your_auth_token_here</p>
              <p>TWILIO_PHONE_NUMBER=+15551234567</p>
            </div>
          </SetupStep>
          <SetupStep
            number={4}
            title="Set Up the Webhook"
            description='In Twilio console, go to your phone number settings. Under "Messaging", set the webhook URL for incoming messages to:'
          >
            <div className="mt-3 bg-gray-900 dark:bg-gray-950 rounded-lg p-4 font-mono text-sm text-gray-100 overflow-x-auto">
              <p>https://your-domain.com/sms/webhook</p>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Method should be HTTP POST. If you are testing locally, use ngrok to expose your local server.
            </p>
          </SetupStep>
          <SetupStep
            number={5}
            title="Add Phone Numbers to Employee Profiles"
            description='Make sure each employee has their phone number saved in their profile. Go to Employees, edit each employee, and fill in the Phone field. The number format should match what Twilio sends (usually +1XXXXXXXXXX).'
          />
          <SetupStep
            number={6}
            title="Test It"
            description="Text your Twilio number with HELP from one of your employee phones. You should get back a list of commands. Then try booking a shift with something like:"
          >
            <div className="mt-3 bg-gray-900 dark:bg-gray-950 rounded-lg p-4 font-mono text-sm text-gray-100">
              <p>SHIFT 2026-03-20 09:00 17:00</p>
            </div>
          </SetupStep>
        </div>
      </div>

      {/* commands reference */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">SMS Commands Reference</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Share these with your employees so they know what to text
          </p>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
          <CommandRow
            command="SHIFT 2026-03-20 09:00 17:00"
            description="Book a shift on March 20th from 9am to 5pm"
          />
          <CommandRow
            command="SHIFT tomorrow 08:00 16:00"
            description='Book a shift for tomorrow. Also works with "today" or day names like "monday"'
          />
          <CommandRow
            command="SHIFT 03/20 09:00-17:00"
            description="Short date format with dash between times"
          />
          <CommandRow
            command="STATUS"
            description="See your next 5 upcoming shifts"
          />
          <CommandRow
            command="CANCEL 2026-03-20"
            description="Cancel your shift on that date"
          />
          <CommandRow
            command="HELP"
            description="Get a list of commands texted back"
          />
        </div>
      </div>

      {/* heads up section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-500 mt-0.5" />
          <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
            <p className="font-medium text-gray-900 dark:text-white">Things to keep in mind</p>
            <ul className="list-disc list-inside space-y-1 text-gray-500 dark:text-gray-400">
              <li>Employee phone numbers in profiles must match what Twilio sends (e.g., +15551234567)</li>
              <li>Only active employees can book shifts via SMS</li>
              <li>The system checks for time conflicts before booking</li>
              <li>Cancelled shifts are kept in the system but marked as cancelled</li>
              <li>If an employee has multiple shifts on the same day, CANCEL removes the first active one</li>
              <li>Twilio trial accounts can only text verified phone numbers</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupStep({ number, title, description, children }: {
  number: number;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 p-6">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-sm font-bold">
        {number}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-gray-900 dark:text-white">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>
        {children}
      </div>
    </div>
  );
}

function CommandRow({ command, description }: { command: string; description: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 px-6">
      <code className="text-sm font-mono bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-3 py-1.5 rounded-lg whitespace-nowrap">
        {command}
      </code>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  );
}

export default SmsBookingPage;
