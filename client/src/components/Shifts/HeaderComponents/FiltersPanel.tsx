import React from 'react';

interface FiltersPanelProps {
  showFilters: boolean;
  labels: { label: string; checked: boolean }[];
  onUpdateLabel: (label: { label: string; checked: boolean }) => void;
}

const FiltersPanel: React.FC<FiltersPanelProps> = ({
  showFilters,
  labels,
  onUpdateLabel
}) => {
  if (!showFilters) return null;

  return (
    <div className="border-t border-gray-100/50 pt-6">
      <div className="bg-gradient-to-br from-gray-50/50 to-gray-50/30 rounded-2xl p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Employee Filter */}
          {labels.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-4 tracking-tight">
                Filter by Employee
              </label>
              <div className="space-y-3 max-h-36 overflow-y-auto">
                {labels.map((label, index) => (
                  <label key={index} className="flex items-center space-x-4 p-2 hover:bg-white/60 rounded-xl transition-all duration-200">
                    <input
                      type="checkbox"
                      checked={label.checked}
                      onChange={(e) => onUpdateLabel({ ...label, checked: e.target.checked })}
                      className="w-5 h-5 text-black bg-white border-gray-300 rounded-lg focus:ring-black focus:ring-2"
                    />
                    <span className="text-sm font-medium text-gray-700">{label.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Priority Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-4 tracking-tight">
              Priority Level
            </label>
            <div className="space-y-3">
              {[
                { value: 'high', label: 'High Priority', color: 'bg-red-500' },
                { value: 'medium', label: 'Medium Priority', color: 'bg-yellow-500' },
                { value: 'low', label: 'Low Priority', color: 'bg-green-500' }
              ].map((priority) => (
                <label key={priority.value} className="flex items-center space-x-4 p-2 hover:bg-white/60 rounded-xl transition-all duration-200">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="w-5 h-5 text-black bg-white border-gray-300 rounded-lg focus:ring-black focus:ring-2"
                  />
                  <div className={`w-4 h-4 rounded-xl ${priority.color} shadow-sm`}></div>
                  <span className="text-sm font-medium text-gray-700">{priority.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Date Range Filter */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-4 tracking-tight">
              Date Range
            </label>
            <div className="space-y-4">
              <input
                type="date"
                className="w-full px-4 py-3 text-sm bg-white border border-gray-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black font-medium transition-all duration-200"
                placeholder="Start date"
              />
              <input
                type="date"
                className="w-full px-4 py-3 text-sm bg-white border border-gray-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black font-medium transition-all duration-200"
                placeholder="End date"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FiltersPanel;