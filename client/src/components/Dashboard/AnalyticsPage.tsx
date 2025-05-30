import React, { useEffect, useState } from 'react';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';
import BarChartIcon from '@mui/icons-material/BarChart';
import PieChartIcon from '@mui/icons-material/PieChart';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import AssessmentIcon from '@mui/icons-material/Assessment';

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
        const employeesResponse = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
        const employeesData = await employeesResponse.json();
        
        const companiesResponse = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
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
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-reverse"></div>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Employees",
      value: analytics.totalEmployees,
      icon: PeopleIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      change: "+12%",
      changeColor: "text-emerald-600"
    },
    {
      title: "Growth Rate",
      value: `${analytics.growthRate}%`,
      icon: TrendingUpIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      change: "+5%",
      changeColor: "text-emerald-600"
    },
    {
      title: "Active Companies",
      value: analytics.activeCompanies,
      icon: BusinessIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      change: "+2 new",
      changeColor: "text-emerald-600"
    },
    {
      title: "Completed Shifts",
      value: analytics.completedShifts,
      icon: WorkIcon,
      gradient: "from-orange-500 to-amber-600",
      bgGradient: "from-orange-50 to-amber-100",
      change: "+8%",
      changeColor: "text-emerald-600"
    }
  ];

  const chartSections = [
    {
      title: "Employee Growth",
      icon: ShowChartIcon,
      gradient: "from-blue-500 to-indigo-600",
      description: "Track employee recruitment and retention trends"
    },
    {
      title: "Shift Distribution",
      icon: PieChartIcon,
      gradient: "from-purple-500 to-pink-600",
      description: "Analyze shift patterns across departments"
    },
    {
      title: "Company Performance",
      icon: BarChartIcon,
      gradient: "from-emerald-500 to-teal-600",
      description: "Monitor company productivity metrics"
    },
    {
      title: "Revenue Analytics",
      icon: AssessmentIcon,
      gradient: "from-orange-500 to-red-600",
      description: "Financial performance and revenue streams"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Analytics Dashboard
          </h1>
          <p className="text-slate-600 text-lg">
            Comprehensive insights and business intelligence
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
                <div className={`text-sm font-semibold ${stat.changeColor} flex items-center`}>
                  <TrendingUpIcon className="h-4 w-4 mr-1" />
                  {stat.change}
                </div>
                <p className="text-xs text-slate-500">from last month</p>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
              <p className="text-slate-600 font-medium">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {chartSections.map((chart, index) => (
          <div key={index} className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${chart.gradient} shadow-lg`}>
                <chart.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800">{chart.title}</h3>
                <p className="text-slate-600 text-sm">{chart.description}</p>
              </div>
            </div>
            
            <div className="h-80 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl border border-slate-200/50 flex items-center justify-center relative overflow-hidden">
              {/* Decorative background pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-4 left-4 w-6 h-6 bg-blue-500 rounded-full"></div>
                <div className="absolute top-8 right-8 w-4 h-4 bg-purple-500 rounded-full"></div>
                <div className="absolute bottom-6 left-8 w-5 h-5 bg-emerald-500 rounded-full"></div>
                <div className="absolute bottom-4 right-6 w-3 h-3 bg-orange-500 rounded-full"></div>
              </div>
              
              <div className="text-center z-10">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${chart.gradient} flex items-center justify-center shadow-lg`}>
                  <chart.icon className="w-8 h-8 text-white" />
                </div>
                <p className="text-lg font-semibold text-slate-700 mb-2">Chart Implementation</p>
                <p className="text-sm text-slate-500">Advanced analytics charts will be integrated here</p>
                <div className="mt-4 px-4 py-2 bg-white/60 backdrop-blur-sm rounded-lg border border-white/50">
                  <span className="text-xs text-slate-600 font-medium">Coming Soon</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Additional Insights */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg">
            <AssessmentIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800">Key Insights</h3>
            <p className="text-slate-600">Data-driven business recommendations</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl border border-blue-200/50">
            <h4 className="font-bold text-blue-800 mb-2">Employee Productivity</h4>
            <p className="text-blue-700 text-sm">Average productivity increased by 15% this quarter</p>
          </div>
          <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-100 rounded-xl border border-emerald-200/50">
            <h4 className="font-bold text-emerald-800 mb-2">Shift Optimization</h4>
            <p className="text-emerald-700 text-sm">Optimal shift allocation reduces costs by 12%</p>
          </div>
          <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl border border-purple-200/50">
            <h4 className="font-bold text-purple-800 mb-2">Company Growth</h4>
            <p className="text-purple-700 text-sm">New partnerships driving 20% revenue growth</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage; 