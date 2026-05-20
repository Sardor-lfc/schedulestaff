import React from 'react';
import { Edit, Trash2, Clock, Building } from 'lucide-react';
import { ShiftTemplate } from '../context/GlobalContext';

interface Props {
  template: ShiftTemplate;
  onEdit: () => void;
  onDelete: () => void;
}

const TemplateCard = ({ template, onEdit, onDelete }: Props) => {
  const visibleTags = template.tags?.slice(0, 3) || [];
  const extraTags = (template.tags?.length || 0) - visibleTags.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 hover:shadow-md transition-all duration-200 group">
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
              onClick={onEdit}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
              title="Edit template"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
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

        {visibleTags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {visibleTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                {tag}
              </span>
            ))}
            {extraTags > 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                +{extraTags} more
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateCard;
