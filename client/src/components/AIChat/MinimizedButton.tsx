import React from 'react';
import { Bot, Sparkles } from 'lucide-react';

interface MinimizedButtonProps {
  onClick: () => void;
}

// This is what shows up in the corner when you minimize the chat
export const MinimizedButton: React.FC<MinimizedButtonProps> = ({ onClick }) => {
  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 sm:px-5 sm:py-4 rounded-xl shadow-xl cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2 sm:gap-3 group z-50"
      onClick={onClick}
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
};
