import React from 'react';
import AssessmentIcon from '@mui/icons-material/Assessment';
import BarChartIcon from '@mui/icons-material/BarChart';
import PieChartIcon from '@mui/icons-material/PieChart';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';

const ReportsPage = () => {
  const reportCategories = [
    {
      title: "Employee Reports",
      description: "Detailed analytics on employee performance and hours",
      icon: PeopleIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      items: ["Performance Summary", "Hours Worked", "Attendance Report", "Productivity Metrics"]
    },
    {
      title: "Shift Analytics",
      description: "Comprehensive shift scheduling and utilization reports",
      icon: WorkIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      items: ["Shift Distribution", "Coverage Analysis", "Peak Hours", "Scheduling Efficiency"]
    },
    {
      title: "Company Reports",
      description: "Business insights and company performance metrics",
      icon: BusinessIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      items: ["Revenue Analysis", "Cost Breakdown", "Growth Metrics", "Department Performance"]
    },
    {
      title: "Financial Reports",
      description: "Financial analysis and payroll calculations",
      icon: TrendingUpIcon,
      gradient: "from-orange-500 to-amber-600",
      bgGradient: "from-orange-50 to-amber-100",
      items: ["Payroll Summary", "Cost Analysis", "Budget Reports", "Financial Forecasting"]
    }
  ];

  const chartTypes = [
    {
      title: "Bar Charts",
      icon: BarChartIcon,
      gradient: "from-indigo-500 to-purple-600",
      description: "Compare metrics across different categories"
    },
    {
      title: "Pie Charts",
      icon: PieChartIcon,
      gradient: "from-pink-500 to-rose-600",
      description: "Visualize data distribution and proportions"
    },
    {
      title: "Line Charts",
      icon: TrendingUpIcon,
      gradient: "from-emerald-500 to-teal-600",
      description: "Track trends and changes over time"
    },
    {
      title: "Custom Reports",
      icon: AssessmentIcon,
      gradient: "from-blue-500 to-indigo-600",
      description: "Create tailored reports for specific needs"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Reports & Analytics
          </h1>
          <p className="text-slate-600 text-lg">
            Generate comprehensive reports and insights for your business
          </p>
        </div>
      </div>

      {/* Coming Soon Banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl p-8 text-white shadow-xl">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center">
            <AssessmentIcon className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Advanced Reporting Coming Soon</h2>
          <p className="text-xl text-indigo-100 mb-6">
            We're building powerful analytics and reporting tools to help you make data-driven decisions
          </p>
          <div className="flex items-center justify-center space-x-2 text-indigo-200">
            <CalendarTodayIcon className="w-5 h-5" />
            <span className="font-semibold">Expected Release: Q2 2024</span>
          </div>
        </div>
      </div>

      {/* Report Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {reportCategories.map((category, index) => (
          <div key={index} className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center space-x-4 mb-6">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${category.gradient} shadow-lg`}>
                <category.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">{category.title}</h3>
                <p className="text-slate-600 text-sm">{category.description}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              {category.items.map((item, itemIndex) => (
                <div key={itemIndex} className="flex items-center space-x-3 p-3 bg-slate-50/50 rounded-lg border border-slate-200/50">
                  <div className="w-2 h-2 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full"></div>
                  <span className="text-slate-700 font-medium">{item}</span>
                  <div className="ml-auto px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">
                    Soon
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Chart Types Preview */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg">
            <BarChartIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800">Visualization Options</h3>
            <p className="text-slate-600">Multiple chart types for comprehensive data analysis</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {chartTypes.map((chart, index) => (
            <div key={index} className="group p-4 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl border border-slate-200/50 hover:shadow-lg transition-all duration-300">
              <div className="text-center">
                <div className={`w-12 h-12 mx-auto mb-3 rounded-lg bg-gradient-to-r ${chart.gradient} flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow duration-300`}>
                  <chart.icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-slate-800 mb-2">{chart.title}</h4>
                <p className="text-sm text-slate-600">{chart.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Preview */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-bold text-slate-800 mb-4">Upcoming Features</h3>
          <p className="text-slate-600">Advanced capabilities being developed for comprehensive business intelligence</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl border border-blue-200/50">
            <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <AssessmentIcon className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-bold text-blue-800 mb-2">Real-time Analytics</h4>
            <p className="text-blue-700 text-sm">Live data updates and instant insights</p>
          </div>
          
          <div className="text-center p-6 bg-gradient-to-br from-emerald-50 to-teal-100 rounded-xl border border-emerald-200/50">
            <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
              <TrendingUpIcon className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-bold text-emerald-800 mb-2">Predictive Analysis</h4>
            <p className="text-emerald-700 text-sm">AI-powered forecasting and trends</p>
          </div>
          
          <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-100 rounded-xl border border-purple-200/50">
            <div className="w-12 h-12 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
              <CalendarTodayIcon className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-bold text-purple-800 mb-2">Scheduled Reports</h4>
            <p className="text-purple-700 text-sm">Automated report generation and delivery</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
