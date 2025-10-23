import React from 'react';
import { Bot, Calendar, Clock, MessageSquare } from 'lucide-react';

// First thing you see when opening the chat - explains what the AI can do
export const WelcomeMessage: React.FC = () => {
  return (
    <div className="text-center mt-8 px-4">
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-8 mb-6 border border-blue-100 dark:border-blue-800">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Bot className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Welcome!</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          I'm here to help you manage schedules and time off
        </p>

        <div className="space-y-3 text-sm">
          <FeatureCard
            icon={<Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
            bgColor="bg-blue-100 dark:bg-blue-900/30"
            title="Book Leave"
            description="Request time off for employees"
          />

          <FeatureCard
            icon={<Clock className="w-5 h-5 text-green-600 dark:text-green-400" />}
            bgColor="bg-green-100 dark:bg-green-900/30"
            title="Check Schedules"
            description="View employee availability"
          />

          <FeatureCard
            icon={<MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
            bgColor="bg-purple-100 dark:bg-purple-900/30"
            title="Ask Questions"
            description="Get help with scheduling tasks"
          />
        </div>
      </div>
    </div>
  );
};

// Each of those three capability cards (Book Leave, Check Schedules, etc)
interface FeatureCardProps {
  icon: React.ReactNode;
  bgColor: string;
  title: string;
  description: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, bgColor, title, description }) => {
  return (
    <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 text-left">
      <div className={`w-10 h-10 ${bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-medium text-slate-900 dark:text-white">{title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </div>
  );
};
