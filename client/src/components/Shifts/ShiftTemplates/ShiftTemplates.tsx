import React, { useState, useContext } from 'react';
import { Plus, LayoutTemplate } from 'lucide-react';
import GlobalContext, { ShiftTemplate } from '../context/GlobalContext';
import AdvancedCalendarHeader from '../CalendarComponents/AdvancedCalendarHeader';
import TemplateForm from './TemplateForm';
import TemplateCard from './TemplateCard';

interface ShiftTemplatesProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const emptyTemplate: Partial<ShiftTemplate> = {
  name: '',
  time: '',
  timeEnd: '',
  defaultEmployee: '',
  defaultCompany: '',
  description: '',
  tags: []
};

const ShiftTemplates: React.FC<ShiftTemplatesProps> = ({ activeTab, onTabChange }) => {
  const { shiftTemplates, setShiftTemplates } = useContext(GlobalContext);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ShiftTemplate | null>(null);
  const [formData, setFormData] = useState<Partial<ShiftTemplate>>({ ...emptyTemplate });

  const resetForm = () => {
    setFormData({ ...emptyTemplate });
    setIsCreating(false);
    setEditingTemplate(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingTemplate) {
      setShiftTemplates(shiftTemplates.map(t =>
        t.id === editingTemplate.id ? { ...editingTemplate, ...formData } : t
      ));
      setEditingTemplate(null);
    } else {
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
    setShiftTemplates(shiftTemplates.filter(t => t.id !== templateId));
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-[1600px] mx-auto">
      {/* page header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
        <AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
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

        {isCreating && (
          <TemplateForm
            formData={formData}
            onChange={setFormData}
            isEditing={!!editingTemplate}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        )}

        {/* templates grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {shiftTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onEdit={() => handleEdit(template)}
              onDelete={() => handleDelete(template.id)}
            />
          ))}
        </div>

        {/* empty state */}
        {shiftTemplates.length === 0 && !isCreating && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-12 mt-6">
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
