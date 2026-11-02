import { useState, useRef, useEffect } from 'react';
import { Message, ChatResponse, ErrorResponse } from './types';
import { LEAVE_REFRESH_DELAY } from './constants';
import { saveShiftToLocalStorage, isLeaveBookedMessage, isShiftBookedMessage } from './helpers';
import { API_URL, readError } from '../../utils/api';

interface UseChatProps {
  onLeaveBooked: () => void;
  onShiftBooked?: (shiftEvent: any) => void;
}

// Custom hook that manages the entire chat state and API communication
export const useChat = ({ onLeaveBooked, onShiftBooked }: UseChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  // Smooth scroll to the bottom whenever someone sends a message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // dont yank the page on first mount when theres nothing to scroll to
    if (messages.length === 0) return;
    scrollToBottom();
  }, [messages]);

  // When leave gets booked, wait a bit then trigger the parent's callback
  const handleLeaveBooked = () => {
    setTimeout(() => {
      onLeaveBooked();
    }, LEAVE_REFRESH_DELAY);
  };

  // Save the shift to localStorage and notify parent component
  const handleShiftBooked = (shiftEvent: any) => {
    saveShiftToLocalStorage(shiftEvent);
    if (onShiftBooked) {
      onShiftBooked(shiftEvent);
    }
  };

  // Takes the AI's response, adds it to messages, and checks if we need to trigger any actions
  const processAIResponse = (data: ChatResponse) => {
    setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);

    if (isLeaveBookedMessage(data.message)) {
      handleLeaveBooked();
    }

    if (isShiftBookedMessage(data.message) && data.shiftEvent) {
      handleShiftBooked(data.shiftEvent);
    }
  };

  // Show errors as chat messages so the user knows what went wrong
  const handleError = (error: any) => {
    console.error('AI Chat Error:', error);
    const errorMessage = error.message || 'Sorry, I encountered an error. Please try again.';
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `Error: ${errorMessage}`
    }]);
  };

  // Main function - sends user's message to the API and handles the response
  const sendMessage = async () => {
    if (!input.trim()) return;

    setLoading(true);
    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch(`${API_URL}/ai/chat`, {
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
        const errorData: ErrorResponse | null = await response.json().catch(() => null);
        throw new Error(readError(errorData, `Server error: ${response.status}`));
      }

      const data: ChatResponse = await response.json();

      if (!data.message) {
        throw new Error('Invalid response from server');
      }

      processAIResponse(data);
    } catch (error: any) {
      handleError(error);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    loading,
    isTyping,
    messagesEndRef,
    sendMessage,
  };
};
