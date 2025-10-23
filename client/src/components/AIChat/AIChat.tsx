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
    <div className="fixed bottom-6 right-6 w-[450px] max-h-[650px] rounded-2xl shadow-2xl flex flex-col overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <ChatHeader onMinimize={() => setIsMinimized(true)} />

      {/* Scrollable area where all the messages live */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-[400px] max-h-[480px] bg-slate-50 dark:bg-slate-900">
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
