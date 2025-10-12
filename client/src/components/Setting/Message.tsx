import React from 'react';
import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

type MessageType = 'success' | 'error' | 'warning' | 'info';

interface MessageProps {
  type: MessageType;
  text: string;
  className?: string;
}

// Style mapping for different message types
const MESSAGE_STYLES: Record<MessageType, { container: string; icon: React.ReactNode }> = {
  success: {
    container: 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200',
    icon: <CheckCircle className="w-5 h-5" />,
  },
  error: {
    container: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200',
    icon: <AlertCircle className="w-5 h-5" />,
  },
  warning: {
    container: 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200',
    icon: <AlertTriangle className="w-5 h-5" />,
  },
  info: {
    container: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200',
    icon: <Info className="w-5 h-5" />,
  },
};

// Reusable message display component
export const Message: React.FC<MessageProps> = ({ type, text, className = '' }) => {
  if (!text) return null;

  const { container, icon } = MESSAGE_STYLES[type];

  return (
    <div className={`p-4 rounded-lg border flex items-start space-x-3 ${container} ${className}`}>
      <div className="flex-shrink-0 mt-0.5">{icon}</div>
      <p className="font-jakarta flex-1">{text}</p>
    </div>
  );
};
