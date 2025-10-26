import React, { useState } from 'react';
import Calendar from './Calendar';
import ShiftTemplates from './ShiftTemplates/ShiftTemplates';
import BulkScheduling from './BulkScheduling/BulkScheduling';
import EmployeeAvailability from './EmployeeAvailability/EmployeeAvailability';

type TabType = 'calendar' | 'templates' | 'bulk' | 'availability';

function Shifts() {
  const [activeTab, setActiveTab] = useState<TabType>('calendar');

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as TabType);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'templates':
        return <ShiftTemplates activeTab={activeTab} onTabChange={handleTabChange} />;
      case 'bulk':
        return <BulkScheduling activeTab={activeTab} onTabChange={handleTabChange} />;
      case 'availability':
        return <EmployeeAvailability activeTab={activeTab} onTabChange={handleTabChange} />;
      default:
        return <Calendar activeTab={activeTab} onTabChange={handleTabChange} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/30 dark:bg-gray-900/30 pt-20">
      {/* Content Area - Spacious Layout */}
      <div className="flex-1">
        {renderContent()}
      </div>
    </div>
  );
}

export default Shifts;
