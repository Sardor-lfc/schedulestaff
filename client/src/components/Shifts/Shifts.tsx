import React, { useState } from 'react';
import Calendar from './Calendar';
import ShiftTemplates from './ShiftTemplates/ShiftTemplates';
import BulkScheduling from './BulkScheduling/BulkScheduling';
import EmployeeAvailability from './EmployeeAvailability/EmployeeAvailability';
import {
  Calendar as CalendarIcon,
  LayoutTemplate,
  Copy,
  Users,
  Search,
  Bell,
  Plus,
  Filter,
  MoreVertical
} from 'lucide-react';

type TabType = 'calendar' | 'templates' | 'bulk' | 'availability';

function Shifts() {
  const [activeTab, setActiveTab] = useState<TabType>('calendar');

  const tabs = [
    {
      id: 'calendar' as TabType,
      label: 'Schedule',
      icon: CalendarIcon,
      description: 'Manage shifts and scheduling'
    },
    {
      id: 'templates' as TabType,
      label: 'Templates',
      icon: LayoutTemplate,
      description: 'Create reusable shift templates'
    },
    {
      id: 'bulk' as TabType,
      label: 'Bulk Actions',
      icon: Copy,
      description: 'Bulk scheduling operations'
    },
    {
      id: 'availability' as TabType,
      label: 'Availability',
      icon: Users,
      description: 'Employee availability management'
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'templates':
        return <ShiftTemplates />;
      case 'bulk':
        return <BulkScheduling />;
      case 'availability':
        return <EmployeeAvailability />;
      default:
        return <Calendar />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/30">
      {/* Header - Ultra Clean Uber Style */}
      <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-gray-100/50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Section */}
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <div className="flex items-center space-x-4">
              <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center shadow-sm">
                <CalendarIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight">Shifts</h1>
                <p className="text-xs text-gray-500 font-medium">Workforce scheduling platform</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <button className="hidden sm:flex items-center space-x-2 p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50/80 rounded-xl transition-all duration-200">
                <Search className="w-4 h-4" />
                <span className="text-sm font-medium">Search</span>
              </button>

              <button className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50/80 rounded-xl transition-all duration-200">
                <Filter className="w-4 h-4" />
              </button>

              <button className="relative p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50/80 rounded-xl transition-all duration-200">
                <Bell className="w-4 h-4" />
                <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></div>
              </button>

              <div className="h-6 w-px bg-gray-200 mx-2"></div>

              <button className="flex items-center space-x-2 px-4 py-2.5 bg-black text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-all duration-200 shadow-sm">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:block">New Shift</span>
              </button>

              <button className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50/80 rounded-xl transition-all duration-200">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs - Clean & Minimal */}
          <div className="flex space-x-1 pb-1">
            {tabs.map((tab) => {
              const IconComponent = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group flex items-center space-x-2.5 px-4 py-3 text-sm font-medium transition-all duration-200 relative ${
                    isActive
                      ? 'text-black'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <IconComponent className={`w-4 h-4 transition-colors duration-200 ${
                    isActive ? 'text-black' : 'text-gray-400 group-hover:text-gray-600'
                  }`} />
                  <span className="hidden sm:block">{tab.label}</span>

                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-black rounded-full"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content Area - Spacious Layout */}
      <div className="flex-1">
        {renderContent()}
      </div>
    </div>
  );
}

export default Shifts;
