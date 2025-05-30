import React, { useContext, useEffect, useMemo, useState } from 'react';
import GlobalContext from '../Shifts/context/GlobalContext';
import dayjs from 'dayjs';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import ScheduleIcon from '@mui/icons-material/Schedule';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AssessmentIcon from '@mui/icons-material/Assessment';

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
}

interface Employee {
  _id: string;
  name: string;
  position: string;
  company: string;
  gender: string;
  email: string;
  picture: string;
}

const DashboardPage = () => {
  const [company, setCompany] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const { savedEvents } = useContext(GlobalContext);
  
  const getAllCompany = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setCompany(data);
        setCompanyCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  useEffect(() => {
    getAllCompany();
  }, []);

  const getAllEmployees = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data: Employee[] = await response.json();
      setEmployees(data);
      setEmployeeCount(data.length);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  useEffect(() => {
    getAllEmployees();
  }, []);

  const totalEmployees = useMemo(() => employeeCount, [employeeCount]);
  const totalCompanies = useMemo(() => companyCount, [companyCount]);

  const recentShifts = useMemo(() => {
    if (!savedEvents || !Array.isArray(savedEvents)) return [];
    
    return [...savedEvents]
      .sort((a: any, b: any) => {
        const dateA = dayjs(a.date);
        const dateB = dayjs(b.date);
        return dateB.valueOf() - dateA.valueOf();
      })
      .slice(0, 5);
  }, [savedEvents]);

  const shiftsToday = useMemo(() => {
    if (!savedEvents || !Array.isArray(savedEvents)) return 0;
    const today = dayjs().format('YYYY-MM-DD');
    
    return savedEvents.filter((event: any) => {
      const eventDate = dayjs(event.date).format('YYYY-MM-DD');
      return eventDate === today;
    }).length;
  }, [savedEvents]);

  const totalShifts = useMemo(() => {
    return savedEvents?.length || 0;
  }, [savedEvents]);

  const formatDate = (date: string) => {
    if (!date) return 'No date';
    try {
      const formattedDate = dayjs(date).format('MMM DD, YYYY');
      return formattedDate !== 'Invalid Date' ? formattedDate : 'Invalid Date';
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: PeopleIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      change: "+12%",
      trend: "up"
    },
    {
      title: "Active Companies",
      value: totalCompanies,
      icon: BusinessIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      change: "+8%",
      trend: "up"
    },
    {
      title: "Today's Shifts",
      value: shiftsToday,
      icon: ScheduleIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      change: "+5%",
      trend: "up"
    },
    {
      title: "Total Shifts",
      value: totalShifts,
      icon: AssessmentIcon,
      gradient: "from-orange-500 to-amber-600",
      bgGradient: "from-orange-50 to-amber-100",
      change: "+15%",
      trend: "up"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Welcome to Dashboard
          </h1>
          <p className="text-slate-600 text-lg">
            Monitor your business operations and key metrics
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
                <p className="text-sm font-semibold text-emerald-600">{stat.change}</p>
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

      {/* Recent Shifts Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg">
              <CalendarTodayIcon className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Recent Shifts</h2>
          </div>
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-indigo-50 to-purple-100 rounded-lg border border-indigo-200">
            <ScheduleIcon className="w-4 h-4 text-indigo-600" />
            <span className="text-indigo-700 font-semibold text-sm">{recentShifts.length} Recent</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    <PeopleIcon className="w-4 h-4" />
                    <span>Employee</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    <BusinessIcon className="w-4 h-4" />
                    <span>Company</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    <AccessTimeIcon className="w-4 h-4" />
                    <span>Start Time</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    <AccessTimeIcon className="w-4 h-4" />
                    <span>End Time</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-slate-600 uppercase tracking-wide">
                    <CalendarTodayIcon className="w-4 h-4" />
                    <span>Work Date</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {recentShifts.length > 0 ? (
                recentShifts.map((event: any) => (
                  <tr key={event.id} className="border-t border-slate-100 hover:bg-blue-50/50 transition-colors duration-200">
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{event.title}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-slate-700">{event.company}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-slate-700">{event.time}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-slate-700">{event.timeEnd}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1.5 bg-gradient-to-r from-blue-100 to-indigo-200 text-blue-800 rounded-full text-sm font-semibold">
                        {formatDate(event.date)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center space-y-3">
                      <div className="w-16 h-16 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full flex items-center justify-center">
                        <ScheduleIcon className="w-8 h-8 text-white" />
                      </div>
                      <div className="text-slate-600 font-medium">No recent shifts available</div>
                      <div className="text-slate-500 text-sm">Shifts will appear here once scheduled</div>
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

export default DashboardPage;
