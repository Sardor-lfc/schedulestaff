import React, { useState, useRef, useEffect } from 'react';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import CloseIcon from '@mui/icons-material/Close';
import MinimizeIcon from '@mui/icons-material/Minimize';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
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
  // Get user context
  const userContext = useUserContext();
  
  // All hooks must be called before any conditional returns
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
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);

      if (data.message.includes('Leave booked successfully')) {
        props.onLeaveBooked();
      }

      if (data.message.includes('Shift booked successfully') && data.shiftEvent) {
        const savedEvents = JSON.parse(localStorage.getItem('savedEvents') || '[]');
        savedEvents.push(data.shiftEvent);
        localStorage.setItem('savedEvents', JSON.stringify(savedEvents));
        
        if (props.onShiftBooked) {
          props.onShiftBooked(data.shiftEvent);
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.' 
      }]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  };

  // If no user is logged in, don't render the chat
  if (!userContext || !userContext.userInfo) {
    return null;
  }

  if (isMinimized) {
    return (
      <div 
        className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-blue-500 text-white p-4 rounded-2xl shadow-lg cursor-pointer hover:scale-105 transition-all duration-300 flex items-center gap-3 group backdrop-blur-sm"
        onClick={() => setIsMinimized(false)}
      >
        <div className="bg-white/20 p-2 rounded-xl">
          <SmartToyIcon className="text-white" />
        </div>
        <span className="font-medium">Chat with AI Assistant</span>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-[400px] max-h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col border border-gray-100 overflow-hidden backdrop-blur-lg animate-slideUp">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-xl">
            <SmartToyIcon />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold">AI Assistant</span>
            <span className="text-xs text-blue-100">Always here to help</span>
          </div>
        </div>
        <button 
          onClick={() => setIsMinimized(true)}
          className="p-2 hover:bg-white/20 rounded-xl transition-colors"
        >
          <MinimizeIcon fontSize="small" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 min-h-[350px] max-h-[450px] bg-gray-50/50">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 mt-12 px-4">
            <div className="bg-blue-50 rounded-2xl p-6 mb-6">
              <SmartToyIcon className="text-6xl mb-4 text-blue-500" />
              <p className="text-lg font-medium text-gray-700 mb-3">Welcome! 👋</p>
              <p className="text-sm text-gray-600 mb-4">I'm your AI assistant, ready to help with:</p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2 bg-white p-3 rounded-xl shadow-sm">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  Booking leave for employees
                </li>
                <li className="flex items-center gap-2 bg-white p-3 rounded-xl shadow-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  Checking employee schedules
                </li>
                <li className="flex items-center gap-2 bg-white p-3 rounded-xl shadow-sm">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  Managing time off
                </li>
              </ul>
            </div>
          </div>
        )}
        
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
          >
            <div className={`flex items-start gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' 
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 shadow-lg' 
                  : 'bg-white border-2 border-gray-100'
              }`}>
                {msg.role === 'user' ? (
                  <PersonIcon className="text-white" />
                ) : (
                  <SmartToyIcon className="text-blue-600" />
                )}
              </div>
              <div
                className={`p-4 rounded-2xl ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white'
                    : 'bg-white text-gray-800 shadow-sm border border-gray-100'
                }`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-white rounded-2xl px-5 py-3 shadow-sm border border-gray-100">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm transition-all duration-200"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className={`p-3 rounded-xl ${
              loading || !input.trim()
                ? 'bg-gray-100 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:opacity-90 text-white shadow-lg hover:shadow-xl'
            } transition-all duration-200 flex items-center justify-center min-w-[46px]`}
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat; 