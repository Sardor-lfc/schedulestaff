import React from 'react';
import { Bot, Minimize2, Sparkles } from 'lucide-react';

interface ChatHeaderProps {
  onMinimize: () => void;
}

// Top bar with the AI Assistant title and minimize button
export const ChatHeader: React.FC<ChatHeaderProps> = ({ onMinimize }) => {
  return (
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
        onClick={onMinimize}
        className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200 group"
        aria-label="Minimize chat"
      >
        <Minimize2 className="w-4 h-4 group-hover:scale-90 transition-transform" />
      </button>
    </div>
  );
};
