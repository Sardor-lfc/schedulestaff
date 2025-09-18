import React, { useEffect, useState } from 'react';
import { TrendingUp, Users, Building2, Briefcase, BarChart, PieChart, LineChart, BarChart3 } from 'lucide-react';

interface AnalyticsData {
  totalEmployees: number;
  growthRate: number;
  activeCompanies: number;
  completedShifts: number;
}

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalEmployees: 0,
    growthRate: 0,
    activeCompanies: 0,
    completedShifts: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const employeesResponse = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`);
        const employeesData = await employeesResponse.json();
        
        const companiesResponse = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`);
        const companiesData = await companiesResponse.json();
        
        setAnalytics({
          totalEmployees: Array.isArray(employeesData) ? employeesData.length : 0,
          growthRate: 25,
          activeCompanies: Array.isArray(companiesData) ? companiesData.length : 0,
          completedShifts: 450
        });
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-b-purple-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Employees",
      value: analytics.totalEmployees,
      icon: Users,
      change: "+12%"
    },
    {
      title: "Growth Rate",
      value: `${analytics.growthRate}%`,
      icon: TrendingUp,
      change: "+5%"
    },
    {
      title: "Active Companies",
      value: analytics.activeCompanies,
      icon: Building2,
      change: "+2 new"
    },
    {
      title: "Completed Shifts",
      value: analytics.completedShifts,
      icon: Briefcase,
      change: "+8%"
    }
  ];

  const chartSections = [
    {
      title: "Employee Growth",
      icon: LineChart,
      description: "Track employee recruitment and retention trends"
    },
    {
      title: "Shift Distribution",
      icon: PieChart,
      description: "Analyze shift patterns across departments"
    },
    {
      title: "Company Performance",
      icon: BarChart,
      description: "Monitor company productivity metrics"
    },
    {
      title: "Revenue Analytics",
      icon: BarChart3,
      description: "Financial performance and revenue streams"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900 dark:text-white mb-2">
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive insights and business intelligence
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
                  <p className="text-xs text-gray-500 dark:text-gray-400">from last month</p>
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

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {chartSections.map((chart, index) => {
          const IconComponent = chart.icon;
          return (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <IconComponent className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{chart.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{chart.description}</p>
                </div>
              </div>

              <div className="h-80 bg-gray-50 dark:bg-gray-700/50 rounded-xl flex items-center justify-center relative overflow-hidden">
                <div className="text-center z-10">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <IconComponent className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <p className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Chart Implementation</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Advanced analytics charts will be integrated here</p>
                  <div className="mt-4 px-4 py-2 bg-white dark:bg-gray-600 rounded-lg">
                    <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">Coming Soon</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Additional Insights */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Key Insights</h3>
            <p className="text-gray-600 dark:text-gray-400">Data-driven business recommendations</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <h4 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">Employee Productivity</h4>
            <p className="text-blue-600 dark:text-blue-400 text-sm">Average productivity increased by 15% this quarter</p>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
            <h4 className="font-semibold text-green-700 dark:text-green-300 mb-2">Shift Optimization</h4>
            <p className="text-green-600 dark:text-green-400 text-sm">Optimal shift allocation reduces costs by 12%</p>
          </div>
          <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
            <h4 className="font-semibold text-purple-700 dark:text-purple-300 mb-2">Company Growth</h4>
            <p className="text-purple-600 dark:text-purple-400 text-sm">New partnerships driving 20% revenue growth</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage; 