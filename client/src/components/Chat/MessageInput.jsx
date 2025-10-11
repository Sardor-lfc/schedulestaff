import React from 'react';
import { Send, Smile, Paperclip } from 'lucide-react';

// Bottom input area for typing and sending messages
const MessageInput = ({
  inputRef,
  messageContent,
  handleContentChange,
  handleKeyPress,
  onSend,
  isEmojiPickerOpen,
  setIsEmojiPickerOpen,
  addFileInput,
  handleFileChange,
  files
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-end gap-3">
        <div className="flex-grow relative">
          <textarea
            ref={inputRef}
            rows={1}
            className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Type your message..."
            value={messageContent}
            onChange={handleContentChange}
            onKeyPress={handleKeyPress}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <Smile className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>

          <label className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer">
            <Paperclip className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <input
              type="file"
              onChange={(e) => {
                addFileInput();
                handleFileChange(e, files.length);
              }}
              className="hidden"
            />
          </label>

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

export default MessageInput;
