import React, { useState, useContext } from 'react';
import GlobalContext, { ShiftTemplate } from '../context/GlobalContext';
import AdvancedCalendarHeader from '../CalendarComponents/AdvancedCalendarHeader';
import {
  Plus,
  Edit,
  Trash2,
  Clock,
  Building,
  Save,
  X,
  LayoutTemplate
} from 'lucide-react';

interface ShiftTemplatesProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const ShiftTemplates: React.FC<ShiftTemplatesProps> = ({ activeTab, onTabChange }) => {
  const { shiftTemplates, setShiftTemplates } = useContext(GlobalContext);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ShiftTemplate | null>(null);
  const [formData, setFormData] = useState<Partial<ShiftTemplate>>({
    name: '',
    time: '',
    timeEnd: '',
    defaultEmployee: '',
    defaultCompany: '',
    description: '',
    tags: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingTemplate) {
      // Update existing template
      const updatedTemplates = shiftTemplates.map(template =>
        template.id === editingTemplate.id
          ? { ...editingTemplate, ...formData }
          : template
      );
      setShiftTemplates(updatedTemplates);
      setEditingTemplate(null);
    } else {
      // Create new template
      const newTemplate: ShiftTemplate = {
        id: Date.now(),
        name: formData.name || '',
        time: formData.time || '',
        timeEnd: formData.timeEnd || '',
        defaultEmployee: formData.defaultEmployee,
        defaultCompany: formData.defaultCompany,
        description: formData.description,
        tags: formData.tags || []
      };
      setShiftTemplates([...shiftTemplates, newTemplate]);
      setIsCreating(false);
    }

    resetForm();
  };

  const handleEdit = (template: ShiftTemplate) => {
    setEditingTemplate(template);
    setFormData(template);
    setIsCreating(true);
  };

  const handleDelete = (templateId: number | string) => {
    const updatedTemplates = shiftTemplates.filter(template => template.id !== templateId);
    setShiftTemplates(updatedTemplates);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      time: '',
      timeEnd: '',
      defaultEmployee: '',
      defaultCompany: '',
      description: '',
      tags: []
    });
    setIsCreating(false);
    setEditingTemplate(null);
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !formData.tags?.includes(tag.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), tag.trim()]
      });
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter(tag => tag !== tagToRemove) || []
    });
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-[1600px] mx-auto">
      {/* Header - Minimalist */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
        <AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight">Shift Templates</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">Create and manage reusable shift patterns</p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
          >
          <Plus className="w-4 h-4 mr-2" />
          New Template
        </button>
      </div>

      {/* Create/Edit Form */}
      {isCreating && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {editingTemplate ? 'Edit Template' : 'Create New Template'}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Define a reusable shift pattern that can be applied to multiple employees
                </p>
              </div>
              <button
                onClick={resetForm}
                className="inline-flex items-center justify-center w-9 h-9 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-900 dark:text-white">
                    Template Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                    value={formData.defaultCompany}
                    onChange={(e) => setFormData({ ...formData, defaultCompany: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="Default company"
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-900 dark:text-white">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-blue-400 focus:border-black dark:focus:border-blue-400 text-sm"
                    required
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-900 dark:text-white">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={formData.timeEnd}
                    onChange={(e) => setFormData({ ...formData, timeEnd: e.target.value })}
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
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  {formData.tags?.map((tag, index) => (
                    <span
                      key={index}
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
                  onClick={resetForm}
                  className="px-6 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {editingTemplate ? 'Update' : 'Create'} Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Templates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shiftTemplates.map((template) => (
          <div
            key={template.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 hover:shadow-md transition-all duration-200 group"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {template.name}
                  </h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span className="font-medium">{template.time} - {template.timeEnd}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEdit(template)}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
                    title="Edit template"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all duration-200"
                    title="Delete template"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {template.defaultCompany && (
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                  <Building className="w-4 h-4" />
                  <span>{template.defaultCompany}</span>
                </div>
              )}

              {template.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {template.description}
                </p>
              )}

              {template.tags && template.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {template.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                    >
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                      +{template.tags.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

        {shiftTemplates.length === 0 && !isCreating && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <LayoutTemplate className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No templates yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
                Create reusable shift templates to streamline your scheduling process and save time.
              </p>
              <button
                onClick={() => setIsCreating(true)}
                className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Template
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShiftTemplates;
