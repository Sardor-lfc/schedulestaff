import React, { useContext, useEffect, useState } from 'react'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import PeopleIcon from '@mui/icons-material/People'
import ScheduleIcon from '@mui/icons-material/Schedule'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import Labels from './Labels'
import GlobalContext from '../context/GlobalContext'

export default function Sidebar() {
  const { savedEvents, employeeHours } = useContext(GlobalContext);
  const [employees, setEmployees] = useState([]);
  const [totalHoursWorked, setTotalHoursWorked] = useState(0);
  
  useEffect(() => {
    // Fetch employees data
    const fetchEmployees = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        if (response.ok) {
          const data = await response.json();
          setEmployees(data);
        }
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };

    fetchEmployees();
  }, []);

  useEffect(() => {
    // Calculate total hours from employeeHours context
    const total = Object.values(employeeHours || {}).reduce((acc, hours) => acc + (hours || 0), 0);
    setTotalHoursWorked(total);
  }, [employeeHours]);

  const totalShifts = savedEvents?.length || 0;
  const uniqueEmployees = savedEvents ? [...new Set(savedEvents.map(event => event.title))].length : 0;
  const totalEmployeesInSystem = employees?.length || 0;

  const stats = [
    {
      title: "Total Shifts",
      value: totalShifts,
      icon: ScheduleIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
    },
    {
      title: "Scheduled Staff",
      value: uniqueEmployees,
      icon: PeopleIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
    },
    {
      title: "Total Hours",
      value: totalHoursWorked > 0 ? `${totalHoursWorked.toFixed(1)}h` : '0h',
      icon: TrendingUpIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
    },
    {
      title: "Total Employees",
      value: totalEmployeesInSystem,
      icon: PeopleIcon,
      gradient: "from-orange-500 to-orange-600", 
      bgGradient: "from-orange-50 to-orange-100",
    },
  ];

  return (
    <aside className="w-96 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-r border-white/50 dark:border-gray-700/50 p-6 space-y-6 overflow-y-auto max-h-full">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg">
          <CalendarTodayIcon className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-gray-200">Shift Dashboard</h3>
      </div>

      {/* Stats Cards */}
      <div className="space-y-3">
        {stats.map((stat, index) => (
          <div key={index} className={`bg-gradient-to-r ${stat.bgGradient} dark:from-gray-700 dark:to-gray-600 rounded-xl p-4 border border-white/50 dark:border-gray-600/50 shadow-sm hover:shadow-md transition-all duration-200`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-gray-300 uppercase tracking-wide">{stat.title}</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">{stat.value}</p>
              </div>
              <div className={`p-2 bg-gradient-to-r ${stat.gradient} rounded-lg shadow-md`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Active Employees List */}
      {uniqueEmployees > 0 && savedEvents && (
        <div className="bg-gradient-to-br from-indigo-50 to-blue-100 dark:from-gray-700 dark:to-gray-600 rounded-2xl p-4 border border-indigo-200/50 dark:border-gray-600/50">
          <h4 className="text-sm font-bold text-slate-700 dark:text-gray-200 mb-3">Currently Scheduled</h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {[...new Set(savedEvents.map(event => event.title))].map((employeeName, index) => {
              const employeeShifts = savedEvents.filter(event => event.title === employeeName).length;
              const hoursWorked = employeeHours?.[employeeName] || 0;
              return (
                <div key={index} className="flex items-center justify-between text-xs bg-white/60 dark:bg-gray-800/60 rounded-lg p-2">
                  <span className="font-medium text-slate-700 dark:text-gray-200">{employeeName}</span>
                  <div className="text-right">
                    <div className="text-blue-600 dark:text-blue-400 font-semibold">{employeeShifts} shifts</div>
                    <div className="text-slate-500 dark:text-gray-400">{hoursWorked.toFixed(1)}h</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Labels Filter */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-700 dark:to-gray-600 rounded-2xl p-4 border border-purple-200/50 dark:border-gray-600/50">
        <Labels />
      </div>
    </aside>
  )
}
