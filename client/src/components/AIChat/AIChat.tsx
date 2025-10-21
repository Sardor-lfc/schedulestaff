import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Minimize2, Sparkles, Calendar, Clock, MessageSquare } from 'lucide-react';
import { useUserContext } from '../../UserContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  onLeaveBooked: () => void;
  onShiftBooked?: (shiftEvent: any) => void;
}

const AIChat = (props: Props) => {
  const userContext = useUserContext();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(true);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    setLoading(true);
    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/ai/chat`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.message) {
        throw new Error('Invalid response from server');
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);

      // Check if leave was booked and trigger refresh
      if (data.message.includes('Leave booked successfully')) {
        console.log('Leave booked! Refreshing leave data...');
        // Small delay to ensure backend has saved the data
        setTimeout(() => {
          props.onLeaveBooked();
        }, 500);
      }

      if (data.message.includes('Shift booked successfully') && data.shiftEvent) {
        const savedEvents = JSON.parse(localStorage.getItem('savedEvents') || '[]');
        savedEvents.push(data.shiftEvent);
        localStorage.setItem('savedEvents', JSON.stringify(savedEvents));

        if (props.onShiftBooked) {
          props.onShiftBooked(data.shiftEvent);
        }
      }
    } catch (error: any) {
      console.error('AI Chat Error:', error);
      const errorMessage = error.message || 'Sorry, I encountered an error. Please try again.';
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${errorMessage}`
      }]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  };

  // Don't render if no user is logged in
  if (!userContext || !userContext.userInfo) {
    return null;
  }

  // Minimized floating button
  if (isMinimized) {
    return (
      <div
        className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-4 rounded-2xl shadow-xl cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-3 group z-50"
        onClick={() => setIsMinimized(false)}
      >
        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-sm">AI Assistant</span>
          <span className="text-xs text-blue-100">Click to chat</span>
        </div>
        <Sparkles className="w-4 h-4 text-blue-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-[450px] max-h-[650px] rounded-2xl shadow-2xl flex flex-col overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 z-50 animate-in slide-in-from-bottom-5 duration-300">
      {/* Header */}
      <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base">AI Assistant</span>
            <span className="text-xs text-blue-100 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Always ready to help
            </span>
          </div>
        </div>
        <button
          onClick={() => setIsMinimized(true)}
          className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200 group"
          aria-label="Minimize chat"
        >
          <Minimize2 className="w-4 h-4 group-hover:scale-90 transition-transform" />
        </button>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-[400px] max-h-[480px] bg-slate-50 dark:bg-slate-900">
        {messages.length === 0 && (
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
                <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 text-left">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">Book Leave</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Request time off for employees</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 text-left">
                  <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">Check Schedules</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">View employee availability</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 text-left">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">Ask Questions</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Get help with scheduling tasks</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            <div className={`flex items-start gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
                  : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600'
              }`}>
                {msg.role === 'user' ? (
                  <User className="w-5 h-5 text-white" />
                ) : (
                  <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`px-4 py-3 rounded-2xl shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shadow-sm">
                <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-3 shadow-sm">
                <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all duration-200"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className={`px-4 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center min-w-[48px] ${
              loading || !input.trim()
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl hover:scale-105'
            }`}
            aria-label="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
