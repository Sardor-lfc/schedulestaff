import React from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCheck } from 'lucide-react';
import { getInitials, getAvatarColor, formatTime } from './avatarHelpers';

// Shows a single message bubble with sender info and timestamp
const MessageBubble = ({ message, isUser }) => {
  const { user, content, timestamp, read } = message;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      {!isUser && (
        <div className="flex-shrink-0 mr-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
            style={{ backgroundColor: getAvatarColor(user) }}
          >
            {getInitials(user)}
          </div>
        </div>
      )}
      <div className="flex flex-col max-w-[70%]">
        {!isUser && (
          <div className="flex items-center gap-2 mb-1 px-1">
            <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">
              {user}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {formatTime(timestamp)}
            </span>
          </div>
        )}
        <div
          className={`px-4 py-2.5 rounded-lg ${
            isUser
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
          }`}
        >
          <p className="text-base leading-relaxed">
            {content}
          </p>
        </div>
        {isUser && (
          <div className="flex items-center justify-end gap-2 mt-1 px-1">
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {formatTime(timestamp)}
            </span>
            {read ? (
              <CheckCheck className="w-3 h-3 text-blue-500" />
            ) : (
              <Check className="w-3 h-3 text-gray-400" />
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
