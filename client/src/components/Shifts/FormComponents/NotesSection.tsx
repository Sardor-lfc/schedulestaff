import React from 'react';

interface NotesSectionProps {
  notes: string;
  onNotesChange: (notes: string) => void;
}

const NotesSection: React.FC<NotesSectionProps> = ({ notes, onNotesChange }) => {
  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-900 tracking-tight">
        Additional Notes
      </label>
      <textarea
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder="Add any additional notes or instructions for this shift..."
        rows={4}
        className="w-full px-5 py-4 bg-gray-50/50 border border-gray-200/50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black focus:bg-white text-sm font-medium resize-none transition-all duration-200"
      />
    </div>
  );
};

export default NotesSection;