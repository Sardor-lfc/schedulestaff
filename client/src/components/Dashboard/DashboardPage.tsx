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
  
  const getAllCompany = async (signal: AbortSignal) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`, {
        signal,
        credentials: 'include'
      });
      if (!response.ok) {
        if (response.status === 401) {
          console.error('Unauthorized - please login');
          return;
        }
        throw new Error('Failed to fetch companies');
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        setCompany(data);
        setCompanyCount(data.length);
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error fetching companies:', error);
      }
    }
  };

  const getAllEmployees = async (signal: AbortSignal) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
        signal,
        credentials: 'include'
      });
      if (!response.ok) {
        if (response.status === 401) {
          console.error('Unauthorized - please login');
          return;
        }
        throw new Error('Network response was not ok');
      }
      const data: Employee[] = await response.json();
      setEmployees(data);
      setEmployeeCount(data.length);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error fetching employees:', error);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    getAllCompany(controller.signal);
    getAllEmployees(controller.signal);

    return () => {
      controller.abort(); 
    };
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
    <div className="space-y-8">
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
                  <div className="flex items-center text-base font-semibold text-green-600 dark:text-green-400" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <TrendingUp className="w-4 h-4 mr-1" />
                    {stat.change}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>vs last month</p>
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>{stat.value}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-base font-medium" style={{ fontFamily: 'Inter, sans-serif' }}>{stat.title}</p>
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>Recent Shifts</h2>
          </div>
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <Clock className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            <span className="text-gray-700 dark:text-gray-300 font-semibold text-base" style={{ fontFamily: 'Inter, sans-serif' }}>{recentShifts.length} Recent</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Users className="w-5 h-5" />
                    <span>Employee</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Building2 className="w-5 h-5" />
                    <span>Company</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Clock className="w-5 h-5" />
                    <span>Start Time</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Clock className="w-5 h-5" />
                    <span>End Time</span>
                  </div>
                </th>
                <th className="text-left p-4">
                  <div className="flex items-center space-x-2 text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Calendar className="w-5 h-5" />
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
                      <div className="font-semibold text-base text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif' }}>{event.title}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-base text-gray-600 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>{event.company}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-base text-gray-600 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>{event.time}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-base text-gray-600 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>{event.timeEnd}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-base font-semibold" style={{ fontFamily: 'Inter, sans-serif' }}>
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
                      <div className="text-gray-600 dark:text-gray-400 font-semibold text-lg" style={{ fontFamily: 'Inter, sans-serif' }}>No recent shifts available</div>
                      <div className="text-gray-500 dark:text-gray-500 text-base" style={{ fontFamily: 'Inter, sans-serif' }}>Shifts will appear here once scheduled</div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analytics Section */}
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>Analytics Overview</h2>
            <p className="text-gray-600 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>Performance metrics and insights</p>
          </div>
        </div>

        {/* Analytics Charts Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { title: "Employee Growth", icon: TrendingUp, description: "Track employee recruitment and retention trends" },
            { title: "Shift Distribution", icon: Calendar, description: "Analyze shift patterns across departments" },
            { title: "Company Performance", icon: Building2, description: "Monitor company productivity metrics" },
            { title: "Revenue Analytics", icon: BarChart3, description: "Financial performance and revenue streams" }
          ].map((chart, index) => {
            const IconComponent = chart.icon;
            return (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                    <IconComponent className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif' }}>{chart.title}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>{chart.description}</p>
                  </div>
                </div>

                <div className="h-64 bg-gray-50 dark:bg-gray-700/50 rounded-xl flex items-center justify-center relative overflow-hidden">
                  <div className="text-center z-10">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                      <IconComponent className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                    </div>
                    <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>Chart Implementation</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>Advanced analytics charts will be integrated here</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
