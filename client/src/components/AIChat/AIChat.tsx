import React, { useState } from 'react';
import { useUserContext } from '../../UserContext';
import { AIChatProps } from './types';
import { useChat } from './useChat';
import { MinimizedButton } from './MinimizedButton';
import { ChatHeader } from './ChatHeader';
import { WelcomeMessage } from './WelcomeMessage';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatInput } from './ChatInput';

// Main component that brings all the pieces together
const AIChat: React.FC<AIChatProps> = ({ onLeaveBooked, onShiftBooked }) => {
  const userContext = useUserContext();
  const [isMinimized, setIsMinimized] = useState(true);

  // useChat hook does the heavy lifting - API calls, state management, etc
  const { messages, input, setInput, loading, isTyping, messagesEndRef, sendMessage } = useChat({
    onLeaveBooked,
    onShiftBooked,
  });

  // If nobody's logged in, don't render anything
  if (!userContext || !userContext.userInfo) {
    return null;
  }

  // When minimized, just show the floating button
  if (isMinimized) {
    return <MinimizedButton onClick={() => setIsMinimized(false)} />;
  }

  // When open, show the full chat interface
  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 left-4 sm:left-auto w-auto sm:w-[450px] max-w-[calc(100vw-2rem)] max-h-[80vh] sm:max-h-[650px] rounded-xl shadow-2xl flex flex-col overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <ChatHeader onMinimize={() => setIsMinimized(true)} />

      {/* messages list */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 min-h-0 bg-gray-50 dark:bg-gray-900">
        {messages.length === 0 && <WelcomeMessage />}

        {messages.map((msg, index) => (
          <MessageBubble key={index} message={msg} />
        ))}

        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      <ChatInput
        value={input}
        onChange={setInput}
        onSend={sendMessage}
        disabled={loading}
      />
    </div>
  );
};

export default AIChat;
