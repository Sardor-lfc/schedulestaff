import React, { useEffect, useState } from 'react';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';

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
        // Fetch employees count
        const employeesResponse = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
        const employeesData = await employeesResponse.json();
        
        // Fetch companies count
        const companiesResponse = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
        const companiesData = await companiesResponse.json();
        
        // Calculate analytics
        setAnalytics({
          totalEmployees: Array.isArray(employeesData) ? employeesData.length : 0,
          growthRate: 25, // This should be calculated based on historical data
          activeCompanies: Array.isArray(companiesData) ? companiesData.length : 0,
          completedShifts: 450 // This should come from your shifts data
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 hover:scale-105"
             style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium opacity-75">Total Employees</p>
              <p className="text-4xl font-bold mt-2">{analytics.totalEmployees}</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-500/10">
              <PeopleIcon className="text-blue-500 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-500">↑ 12% from last month</div>
          </div>
        </div>

        <div className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 hover:scale-105"
             style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium opacity-75">Growth Rate</p>
              <p className="text-4xl font-bold mt-2">{analytics.growthRate}%</p>
            </div>
            <div className="p-4 rounded-xl bg-green-500/10">
              <TrendingUpIcon className="text-green-500 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-500">↑ 5% from last month</div>
          </div>
        </div>

        <div className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 hover:scale-105"
             style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium opacity-75">Active Companies</p>
              <p className="text-4xl font-bold mt-2">{analytics.activeCompanies}</p>
            </div>
            <div className="p-4 rounded-xl bg-purple-500/10">
              <BusinessIcon className="text-purple-500 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-500">↑ 2 new this month</div>
          </div>
        </div>

        <div className="rounded-2xl p-6 border backdrop-blur-sm transition-all duration-300 hover:scale-105"
             style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium opacity-75">Completed Shifts</p>
              <p className="text-4xl font-bold mt-2">{analytics.completedShifts}</p>
            </div>
            <div className="p-4 rounded-xl bg-orange-500/10">
              <WorkIcon className="text-orange-500 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-500">↑ 8% from last month</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="rounded-2xl p-6 border backdrop-blur-sm"
             style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
          <h3 className="text-2xl font-semibold mb-6">Employee Growth</h3>
          <div className="h-80 flex items-center justify-center">
            <p className="text-lg opacity-75">Chart will be implemented here</p>
          </div>
        </div>

        <div className="rounded-2xl p-6 border backdrop-blur-sm"
             style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
          <h3 className="text-2xl font-semibold mb-6">Shift Distribution</h3>
          <div className="h-80 flex items-center justify-center">
            <p className="text-lg opacity-75">Chart will be implemented here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage; 