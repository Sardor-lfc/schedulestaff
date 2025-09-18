import React, { useContext, useEffect, useMemo, useState } from 'react';
import GlobalContext from '../Shifts/context/GlobalContext';
import dayjs from 'dayjs';
import { Users, Building2, Calendar, Clock, BarChart3, TrendingUp } from 'lucide-react';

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
  const [, setCompany] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const { savedEvents } = useContext(GlobalContext);
  
  const getAllCompany = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`);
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
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`);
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
      icon: Users,
      change: "+12%",
      trend: "up"
    },
    {
      title: "Active Companies",
      value: totalCompanies,
      icon: Building2,
      change: "+8%",
      trend: "up"
    },
    {
      title: "Today's Shifts",
      value: shiftsToday,
      icon: Calendar,
      change: "+5%",
      trend: "up"
    },
    {
      title: "Total Shifts",
      value: totalShifts,
      icon: BarChart3,
      change: "+15%",
      trend: "up"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900 dark:text-white mb-2">
            Welcome to Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor your business operations and key metrics
          </p>
        </div>
      </div>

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

      {/* Recent Shifts Section */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Shifts</h2>
          </div>
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <Clock className="w-4 h-4 text-gray-600 dark:text-gray-300" />
            <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">{recentShifts.length} Recent</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Users className="w-4 h-4" />
                    <span>Employee</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Building2 className="w-4 h-4" />
                    <span>Company</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Clock className="w-4 h-4" />
                    <span>Start Time</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Clock className="w-4 h-4" />
                    <span>End Time</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Calendar className="w-4 h-4" />
                    <span>Work Date</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {recentShifts.length > 0 ? (
                recentShifts.map((event: any) => (
                  <tr key={event.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                    <td className="p-4">
                      <div className="font-medium text-gray-900 dark:text-white">{event.title}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-gray-600 dark:text-gray-400">{event.company}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-gray-600 dark:text-gray-400">{event.time}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-gray-600 dark:text-gray-400">{event.timeEnd}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                        {formatDate(event.date)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center space-y-3">
                      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <Clock className="w-8 h-8 text-gray-400" />
                      </div>
                      <div className="text-gray-600 dark:text-gray-400 font-medium">No recent shifts available</div>
                      <div className="text-gray-500 dark:text-gray-500 text-sm">Shifts will appear here once scheduled</div>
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
