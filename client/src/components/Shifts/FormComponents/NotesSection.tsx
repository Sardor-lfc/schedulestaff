import React from 'react';

interface NotesSectionProps {
  notes: string;
  onNotesChange: (notes: string) => void;
}

const NotesSection: React.FC<NotesSectionProps> = ({ notes, onNotesChange }) => {
  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
        Additional Notes
      </label>
      <textarea
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder="Add any additional notes or instructions for this shift..."
        rows={4}
        className="w-full px-5 py-4 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-700/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-blue-400/20 focus:border-black dark:focus:border-blue-400 focus:bg-white dark:focus:bg-gray-800 text-sm font-medium resize-none transition-all duration-200 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
      />
    </div>
  );
};

export default NotesSection;
