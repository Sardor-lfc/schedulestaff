import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Phone, Video, MoreVertical, MessageCircle, Send } from 'lucide-react';
import { getInitials, getAvatarColor, formatTime } from './avatarHelpers';
import TypingIndicator from './TypingIndicator';
import { Check, CheckCheck } from 'lucide-react';

// Full screen view for direct messaging with a single employee
const DirectMessageView = ({
  employee,
  currentUser,
  onBack,
  messages,
  onSend,
  messageContent,
  setMessageContent,
  isTyping
}) => {
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  // Only show messages between current user and this employee
  const directMessages = messages.filter(msg =>
    (msg.user === currentUser && msg.recipient === employee.name) ||
    (msg.user === employee.name && msg.recipient === currentUser)
  );

  return (
    <div className="flex flex-col h-full">
      {/* Direct Message Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>

          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium"
            style={{ backgroundColor: getAvatarColor(employee.name) }}
          >
            {getInitials(employee.name)}
          </div>

          <div className="flex-1">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              {employee.name}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {employee.position} • {employee.department || 'No Department'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <Phone className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <Video className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Direct Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-gray-900/50">
        {directMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
              <MessageCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
              Start a conversation
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Send a message to {employee.name}
            </p>
          </div>
        ) : (
          <>
            {directMessages.map((message, index) => {
              const isUser = message.user === currentUser;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
                >
                  {!isUser && (
                    <div className="flex-shrink-0 mr-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: getAvatarColor(message.user) }}
                      >
                        {getInitials(message.user)}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col max-w-[70%]">
                    {!isUser && (
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">
                          {message.user}
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {formatTime(message.timestamp)}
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
                        {message.content}
                      </p>
                    </div>
                    {isUser && (
                      <div className="flex items-center justify-end gap-2 mt-1 px-1">
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          {formatTime(message.timestamp)}
                        </span>
                        {message.read ? (
                          <CheckCheck className="w-3 h-3 text-blue-500" />
                        ) : (
                          <Check className="w-3 h-3 text-gray-400" />
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            <AnimatePresence>
              {isTyping && <TypingIndicator />}
            </AnimatePresence>
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Direct Message Input */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-end gap-3">
          <div className="flex-grow">
            <textarea
              ref={inputRef}
              rows={1}
              className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder={`Message ${employee.name}...`}
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>

          <button
            disabled={messageContent.trim().length === 0}
            onClick={onSend}
            className={`p-2.5 rounded-lg transition ${
              messageContent.trim().length === 0
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DirectMessageView;
