import React from 'react';
import { Users, CalendarCheck, Clock, TrendingUp } from 'lucide-react';
import { Employee } from '../../../../types/employee';

interface LeaveData {
  _id: string;
  employeeId: string;
  startDate: Date;
  endDate: Date;
  type: string;
  description: string;
  annualAllowance: number;
  usedDays: number;
}

interface LeaveStatsCardsProps {
  employees: Employee[];
  leaveData: LeaveData[];
}

const LeaveStatsCards: React.FC<LeaveStatsCardsProps> = ({ employees, leaveData }) => {
  const stats = [
    {
      title: "Total Employees",
      value: employees.length,
      icon: Users,
      change: "+12%",
      trend: "up" as const
    },
    {
      title: "Active Leaves",
      value: leaveData.filter(leave => new Date(leave.endDate) >= new Date()).length,
      icon: CalendarCheck,
      change: "-8%",
      trend: "down" as const
    },
    {
      title: "Total Leave Days",
      value: leaveData.reduce((acc, curr) => acc + (curr.usedDays || 0), 0),
      icon: Clock,
      change: "+24%",
      trend: "up" as const
    },
    {
      title: "Pending Returns",
      value: leaveData.filter(leave => new Date(leave.endDate) >= new Date()).length,
      icon: TrendingUp,
      change: "+5%",
      trend: "up" as const
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
        >
          <div className="flex items-start justify-between mb-3 sm:mb-4 gap-2">
            <div className="p-2 sm:p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl shrink-0">
              <stat.icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="text-right">
              <div className={`text-xs sm:text-sm font-medium ${
                stat.trend === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                <TrendingUp className="w-3 h-3 inline mr-1" />
                {stat.change}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">vs last month</p>
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white font-['Poppins',_sans-serif] tracking-tight">{stat.value}</h3>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-medium font-['Inter',_system-ui,_sans-serif]">{stat.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LeaveStatsCards;