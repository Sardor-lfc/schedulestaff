import React, { useContext } from 'react';
import GlobalContext, { CalendarEvent } from '../Shifts/context/GlobalContext';
import { Clock, Users, Building2, Calendar, TrendingUp, Briefcase, BarChart3 } from 'lucide-react';
import dayjs from 'dayjs';

const ShiftsPage = () => {
  const { savedEvents, loading, error } = useContext(GlobalContext);

  const totalShifts = savedEvents?.length || 0;
  const uniqueEmployees = savedEvents ? Array.from(new Set(savedEvents.map(event => event.title))).length : 0;
  const uniqueCompanies = savedEvents ? Array.from(new Set(savedEvents.map(event => event.company))).length : 0;
  
  const today = dayjs().format('YYYY-MM-DD');
  const todayShifts = savedEvents?.filter(event => dayjs(event.date).format('YYYY-MM-DD') === today).length || 0;

  const stats = [
    {
      title: "Total Shifts",
      value: totalShifts,
      icon: Clock,
      change: "+15%"
    },
    {
      title: "Active Employees",
      value: uniqueEmployees,
      icon: Users,
      change: "+8%"
    },
    {
      title: "Today's Shifts",
      value: todayShifts,
      icon: Calendar,
      change: "+5%"
    },
    {
      title: "Companies",
      value: uniqueCompanies,
      icon: Building2,
      change: "+12%"
    }
  ];

  const formatDate = (date: string) => {
    return dayjs(date).format('MMM DD, YYYY');
  };

  const getShiftStatus = (date: string) => {
    const shiftDate = dayjs(date);
    const now = dayjs();

    if (shiftDate.isSame(now, 'day')) {
      return { label: 'Today', color: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' };
    } else if (shiftDate.isAfter(now)) {
      return { label: 'Upcoming', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' };
    } else {
      return { label: 'Completed', color: 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300' };
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading shifts...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-6 border border-red-200 dark:border-red-800">
          <h3 className="text-red-800 dark:text-red-400 font-semibold mb-2">Error Loading Shifts</h3>
          <p className="text-red-600 dark:text-red-300">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <IconComponent className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-right">
                  <div className="flex items-center text-sm font-medium text-green-600 dark:text-green-400">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    {stat.change}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">vs last month</p>
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">{stat.value}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{stat.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Shifts Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">All Shifts</h2>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <Clock className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">{totalShifts} Total</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Users className="mr-2 w-4 h-4" />
                    Employee
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Building2 className="mr-2 w-4 h-4" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Clock className="mr-2 w-4 h-4" />
                    Start Time
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Clock className="mr-2 w-4 h-4" />
                    End Time
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Calendar className="mr-2 w-4 h-4" />
                    Date
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <BarChart3 className="mr-2 w-4 h-4" />
                    Status
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {savedEvents && savedEvents.length > 0 ? (
                savedEvents.map((event: CalendarEvent, index) => {
                  const status = getShiftStatus(event.date);
                  return (
                    <tr key={event.id} className="transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 group">
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                              <Users className="h-6 w-6" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                          </div>
                          <div>
                            <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                              {event.title}
                            </span>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Shift #{index + 1}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <Building2 className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          <span className="text-gray-700 dark:text-gray-300 font-medium">{event.company}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          <span className="text-gray-700 dark:text-gray-300 font-medium">{event.time}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          <span className="text-gray-700 dark:text-gray-300 font-medium">{event.timeEnd}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          <span className="text-gray-700 dark:text-gray-300 font-medium">{formatDate(event.date)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-16">
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <Clock className="w-10 h-10 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Shifts Available</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          Start scheduling shifts to see them appear here.
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ShiftsPage;
