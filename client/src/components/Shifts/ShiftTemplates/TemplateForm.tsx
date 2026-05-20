import React from 'react';
import { Save, X } from 'lucide-react';
import { ShiftTemplate } from '../context/GlobalContext';

interface Props {
  formData: Partial<ShiftTemplate>;
  onChange: (data: Partial<ShiftTemplate>) => void;
  isEditing: boolean;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const TemplateForm = ({ formData, onChange, isEditing, onCancel, onSubmit }: Props) => {
  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !formData.tags?.includes(trimmed)) {
      onChange({ ...formData, tags: [...(formData.tags || []), trimmed] });
    }
  };

  const removeTag = (tag: string) => {
    onChange({ ...formData, tags: formData.tags?.filter(t => t !== tag) || [] });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {isEditing ? 'Edit Template' : 'Create New Template'}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Define a reusable shift pattern that can be applied to multiple employees
            </p>
          </div>
          <button
            onClick={onCancel}
            className="inline-flex items-center justify-center w-9 h-9 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6">
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">Template Name</label>
              <input
                type="text"
                value={formData.name || ''}
                onChange={(e) => onChange({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="e.g., Morning Shift"
                required
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">
                Default Company
                <span className="text-gray-400 ml-1">(optional)</span>
              </label>
              <input
                type="text"
                value={formData.defaultCompany || ''}
                onChange={(e) => onChange({ ...formData, defaultCompany: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="Default company"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">Start Time</label>
              <input
                type="time"
                value={formData.time || ''}
                onChange={(e) => onChange({ ...formData, time: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm"
                required
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-900 dark:text-white">End Time</label>
              <input
                type="time"
                value={formData.timeEnd || ''}
                onChange={(e) => onChange({ ...formData, timeEnd: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900 dark:text-white">
              Description
              <span className="text-gray-400 ml-1">(optional)</span>
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => onChange({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm resize-none placeholder-gray-500 dark:placeholder-gray-400"
              rows={3}
              placeholder="Brief description of this shift template..."
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-900 dark:text-white">
              Tags
              <span className="text-gray-400 ml-1">(optional)</span>
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags?.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <input
              type="text"
              placeholder="Add a tag and press Enter"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag(e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-100 dark:border-gray-700">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
            >
              <Save className="w-4 h-4 mr-2" />
              {isEditing ? 'Update' : 'Create'} Template
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TemplateForm;
