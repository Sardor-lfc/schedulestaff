import React, { useRef, useEffect, useMemo } from 'react';
import { MessageCircle } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

// Main container for displaying chat messages
const Messages = ({ user, showTyping, searchQuery }) => {
  const messagesEndRef = useRef(null);

  // TODO: Replace with your actual data fetching logic
  const messages = useMemo(() => [], []);

  // Auto-scroll to bottom when new messages appear
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, showTyping]);

  // Filter messages based on search text
  const filteredMessages = searchQuery
    ? messages.filter(msg =>
        msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.user.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : messages;

  return (
    <div className="flex flex-col p-6 h-full overflow-y-auto">
      {filteredMessages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
            <MessageCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
            {searchQuery ? 'No messages found' : 'No messages yet'}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {searchQuery ? 'Try a different search term' : 'Start a conversation with your team'}
          </p>
        </div>
      ) : (
        <>
          {filteredMessages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isUser={user === message.user}
            />
          ))}
          <AnimatePresence>
            {showTyping && <TypingIndicator />}
          </AnimatePresence>
        </>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default Messages;
