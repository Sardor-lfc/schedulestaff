import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

// Popup for selecting emojis to insert into messages
const EmojiPicker = ({ onEmojiSelect, isOpen, onClose }) => {
  const emojis = {
    'Recent': ['👍', '👋', '😊', '🎉', '✅', '❤️', '🔥', '💯'],
    'Smileys': ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😌', '😍', '🥰', '😘'],
    'Gestures': ['👍', '👎', '👊', '✊', '🤝', '👏', '🙌', '👋', '🤙', '💪'],
    'Work': ['💼', '📁', '📂', '📅', '📊', '📈', '📉', '✅', '📌', '📎'],
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-30"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-16 left-0 z-40 w-full max-w-sm"
          >
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Emoji
                </h3>
                <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded">
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              <div className="p-3 max-h-60 overflow-y-auto">
                {Object.entries(emojis).map(([category, emojiList]) => (
                  <div key={category} className="mb-3">
                    <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                      {category}
                    </h4>
                    <div className="grid grid-cols-8 gap-1">
                      {emojiList.map((emoji, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            onEmojiSelect(emoji);
                            onClose();
                          }}
                          className="text-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default EmojiPicker;
