import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { SlotTemplate } from './types';

interface ShiftTemplateListProps {
  templates: SlotTemplate[];
  onChange: (index: number, field: keyof SlotTemplate, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

const inputClass =
  'rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm text-gray-900 dark:text-white';

const ShiftTemplateList: React.FC<ShiftTemplateListProps> = ({ templates, onChange, onAdd, onRemove }) => (
  <div>
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-700 dark:text-gray-300">Shifts per day</span>
      <button
        onClick={onAdd}
        className="inline-flex items-center text-sm text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white"
      >
        <Plus className="w-4 h-4 mr-1" /> Add shift
      </button>
    </div>

    <div className="mt-2 space-y-2">
      {templates.map((t, i) => (
        <div key={i} className="flex flex-wrap items-end gap-2">
          <input type="time" value={t.time} onChange={e => onChange(i, 'time', e.target.value)} className={inputClass} />
          <span className="text-gray-400 py-2">to</span>
          <input type="time" value={t.timeEnd} onChange={e => onChange(i, 'timeEnd', e.target.value)} className={inputClass} />
          <input
            type="text"
            placeholder="Position (optional)"
            value={t.position}
            onChange={e => onChange(i, 'position', e.target.value)}
            className={inputClass}
          />
          <input
            type="number"
            min={1}
            value={t.staff}
            onChange={e => onChange(i, 'staff', e.target.value)}
            className={`w-20 ${inputClass}`}
            title="How many people for this shift"
          />
          {templates.length > 1 && (
            <button onClick={() => onRemove(i)} className="p-2 text-gray-400 hover:text-red-500">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ))}
    </div>
  </div>
);

export default ShiftTemplateList;
