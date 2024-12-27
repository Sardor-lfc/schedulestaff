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
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalEmployees}</p>
            </div>
            <PeopleIcon className="text-blue-500 h-8 w-8" />
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600">↑ 12% from last month</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Growth Rate</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.growthRate}%</p>
            </div>
            <TrendingUpIcon className="text-green-500 h-8 w-8" />
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600">↑ 5% from last month</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Companies</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.activeCompanies}</p>
            </div>
            <BusinessIcon className="text-purple-500 h-8 w-8" />
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600">↑ 2 new this month</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed Shifts</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.completedShifts}</p>
            </div>
            <WorkIcon className="text-orange-500 h-8 w-8" />
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600">↑ 8% from last month</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Employee Growth</h3>
          <div className="h-64 flex items-center justify-center">
            <p className="text-gray-500">Chart will be implemented here</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Shift Distribution</h3>
          <div className="h-64 flex items-center justify-center">
            <p className="text-gray-500">Chart will be implemented here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage; 