import React, { useContext } from 'react';
import GlobalContext, { CalendarEvent } from '../Shifts/context/GlobalContext';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import dayjs from 'dayjs';

const ShiftsPage = () => {
  const { savedEvents } = useContext(GlobalContext);

  const totalShifts = savedEvents?.length || 0;
  const uniqueEmployees = savedEvents ? Array.from(new Set(savedEvents.map(event => event.title))).length : 0;
  const uniqueCompanies = savedEvents ? Array.from(new Set(savedEvents.map(event => event.company))).length : 0;
  
  const today = dayjs().format('YYYY-MM-DD');
  const todayShifts = savedEvents?.filter(event => dayjs(event.date).format('YYYY-MM-DD') === today).length || 0;

  const stats = [
    {
      title: "Total Shifts",
      value: totalShifts,
      icon: ScheduleIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      change: "+15%"
    },
    {
      title: "Active Employees",
      value: uniqueEmployees,
      icon: PeopleIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      change: "+8%"
    },
    {
      title: "Today's Shifts",
      value: todayShifts,
      icon: CalendarTodayIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      change: "+5%"
    },
    {
      title: "Companies",
      value: uniqueCompanies,
      icon: BusinessIcon,
      gradient: "from-orange-500 to-amber-600",
      bgGradient: "from-orange-50 to-amber-100",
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
      return { label: 'Today', color: 'from-emerald-100 to-teal-100 text-emerald-700 border-emerald-200' };
    } else if (shiftDate.isAfter(now)) {
      return { label: 'Upcoming', color: 'from-blue-100 to-indigo-100 text-blue-700 border-blue-200' };
    } else {
      return { label: 'Completed', color: 'from-slate-100 to-gray-100 text-slate-700 border-slate-200' };
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Shifts Management
          </h1>
          <p className="text-slate-600 text-lg">
            Overview of all scheduled shifts and employee assignments
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="group bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-emerald-600 flex items-center">
                  <TrendingUpIcon className="h-4 w-4 mr-1" />
                  {stat.change}
                </p>
                <p className="text-xs text-slate-500">vs last month</p>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
              <p className="text-slate-600 font-medium">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Shifts Table */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden">
        <div className="p-6 border-b border-white/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                <WorkIcon className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">All Shifts</h2>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-indigo-50 to-purple-100 rounded-lg border border-indigo-200">
              <ScheduleIcon className="w-4 h-4 text-indigo-600" />
              <span className="text-indigo-700 font-semibold text-sm">{totalShifts} Total</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <PeopleIcon className="mr-2 text-blue-600" />
                    Employee
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <BusinessIcon className="mr-2 text-purple-600" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <AccessTimeIcon className="mr-2 text-emerald-600" />
                    Start Time
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <AccessTimeIcon className="mr-2 text-orange-600" />
                    End Time
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <CalendarTodayIcon className="mr-2 text-pink-600" />
                    Date
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <AssessmentIcon className="mr-2 text-indigo-600" />
                    Status
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {savedEvents && savedEvents.length > 0 ? (
                savedEvents.map((event: CalendarEvent, index) => {
                  const status = getShiftStatus(event.date);
                  return (
                    <tr key={event.id} className="transition-all duration-200 hover:bg-blue-50/50 group">
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg group-hover:shadow-xl transition-all duration-200">
                              <PeopleIcon className="h-6 w-6 text-white" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div>
                            <span className="text-lg font-bold text-slate-800 group-hover:text-blue-700 transition-colors duration-200">
                              {event.title}
                            </span>
                            <div className="text-sm text-slate-500">Shift #{index + 1}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <BusinessIcon className="w-4 h-4 text-purple-600" />
                          <span className="text-slate-700 font-medium">{event.company}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <AccessTimeIcon className="w-4 h-4 text-emerald-600" />
                          <span className="text-slate-700 font-medium">{event.time}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <AccessTimeIcon className="w-4 h-4 text-orange-600" />
                          <span className="text-slate-700 font-medium">{event.timeEnd}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center space-x-2">
                          <CalendarTodayIcon className="w-4 h-4 text-pink-600" />
                          <span className="text-slate-700 font-medium">{formatDate(event.date)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <span className={`px-3 py-1.5 rounded-full text-sm font-semibold border bg-gradient-to-r ${status.color}`}>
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
                      <div className="w-20 h-20 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full flex items-center justify-center">
                        <ScheduleIcon className="w-10 h-10 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">No Shifts Available</h3>
                        <p className="text-slate-600">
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
