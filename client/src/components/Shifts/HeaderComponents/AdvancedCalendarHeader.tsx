import React, { useContext, useState } from 'react';
import GlobalContext from '../context/GlobalContext';
import dayjs from 'dayjs';
import DateNavigation from '../HeaderComponents/DateNavigation';
import HeaderActions from '../HeaderComponents/HeaderActions';
import ViewSelector from '../HeaderComponents/ViewSelector';
import StatsDisplay from '../HeaderComponents/StatsDisplay';
import FiltersPanel from '../HeaderComponents/FiltersPanel';

interface AdvancedCalendarHeaderProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const AdvancedCalendarHeader: React.FC<AdvancedCalendarHeaderProps> = ({ activeTab, onTabChange }) => {
  const {
    monthIndex,
    setMonthIndex,
    calendarView,
    setCalendarView,
    setShowEventModal,
    savedEvents,
    labels,
    updateLabel
  } = useContext(GlobalContext);

  const [showFilters, setShowFilters] = useState(false);

  const handlePrevious = () => {
    switch (calendarView) {
      case 'month':
        setMonthIndex(monthIndex - 1);
        break;
      case 'week':
        setMonthIndex(monthIndex - 1);
        break;
      case 'day':
        setMonthIndex(monthIndex - 1);
        break;
    }
  };

  const handleNext = () => {
    switch (calendarView) {
      case 'month':
        setMonthIndex(monthIndex + 1);
        break;
      case 'week':
        setMonthIndex(monthIndex + 1);
        break;
      case 'day':
        setMonthIndex(monthIndex + 1);
        break;
    }
  };

  const handleReset = () => {
    setMonthIndex(dayjs().month());
  };

  const getDateDisplay = () => {
    const date = dayjs().month(monthIndex);
    switch (calendarView) {
      case 'month':
        return date.format('MMMM YYYY');
      case 'week':
        return `Week of ${date.format('MMM DD, YYYY')}`;
      case 'day':
        return date.format('dddd, MMMM DD, YYYY');
      default:
        return date.format('MMMM YYYY');
    }
  };

  const exportToCSV = () => {
    const headers = ['Employee', 'Company', 'Date', 'Start Time', 'End Time', 'Priority', 'Notes'];
    const csvData = savedEvents.map(event => [
      event.title,
      event.company,
      event.date,
      event.time,
      event.timeEnd,
      event.priority || 'medium',
      event.notes || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `shifts_${dayjs().format('YYYY-MM-DD')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const todaysShifts = savedEvents.filter(event =>
    dayjs(event.date).isSame(dayjs(), 'day')
  ).length;

  return (
    <div className="p-6 space-y-6">
      {/* Main Header Row */}
      <div className="flex items-center justify-between">
        {/* Navigation Tabs */}
        {onTabChange && (
          <div className="flex space-x-6">
            <button
              onClick={() => onTabChange('calendar')}
              className={`text-sm font-medium transition-colors ${
                activeTab === 'calendar' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Schedule
            </button>
            <button
              onClick={() => onTabChange('templates')}
              className={`text-sm font-medium transition-colors ${
                activeTab === 'templates' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Templates
            </button>
            <button
              onClick={() => onTabChange('bulk')}
              className={`text-sm font-medium transition-colors ${
                activeTab === 'bulk' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Bulk Actions
            </button>
            <button
              onClick={() => onTabChange('availability')}
              className={`text-sm font-medium transition-colors ${
                activeTab === 'availability' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Availability
            </button>
          </div>
        )}

        {/* Header Actions */}
        <HeaderActions
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters(!showFilters)}
          onExport={exportToCSV}
          onNewShift={() => setShowEventModal(true)}
        />
      </div>

      {/* Date Navigation and View Selector Row */}
      <div className="flex items-center justify-between">
        {/* Date Navigation */}
        <DateNavigation
          dateDisplay={getDateDisplay()}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onToday={handleReset}
        />

        {/* View Selector */}
        <ViewSelector
          calendarView={calendarView}
          onViewChange={setCalendarView}
        />
      </div>

      {/* Stats Display */}
      <div className="flex items-center justify-between">
        <StatsDisplay
          totalShifts={savedEvents.length}
          todayShifts={todaysShifts}
        />
      </div>

      {/* Filters Panel */}
      <FiltersPanel
        showFilters={showFilters}
        labels={labels}
        onUpdateLabel={updateLabel}
      />
    </div>
  );
};

export default AdvancedCalendarHeader;
