import React from 'react';
import { CheckCircle, AlertTriangle, Info } from 'lucide-react';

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
          <CommandRow command="SHIFT 2026-03-20 09:00 17:00" description="Book a shift on March 20th from 9am to 5pm" />
          <CommandRow command="SHIFT tomorrow 08:00 16:00" description='Book a shift for tomorrow. Also works with "today" or day names like "monday"' />
          <CommandRow command="SHIFT 03/20 09:00-17:00" description="Short date format with dash between times" />
          <CommandRow command="STATUS" description="See your next 5 upcoming shifts" />
          <CommandRow command="CANCEL 2026-03-20" description="Cancel your shift on that date" />
          <CommandRow command="HELP" description="Get a list of commands texted back" />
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

export default SetupGuide;
