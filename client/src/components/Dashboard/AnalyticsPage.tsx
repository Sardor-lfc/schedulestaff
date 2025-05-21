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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-['Poppins']">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-gray-600">Total Employees</p>
              <p className="text-4xl font-bold text-gray-800 mt-2">{analytics.totalEmployees}</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-100">
              <PeopleIcon className="text-blue-600 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600 flex items-center">
              <TrendingUpIcon className="h-4 w-4 mr-1" />
              12% from last month
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-gray-600">Growth Rate</p>
              <p className="text-4xl font-bold text-gray-800 mt-2">{analytics.growthRate}%</p>
            </div>
            <div className="p-4 rounded-xl bg-green-100">
              <TrendingUpIcon className="text-green-600 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600 flex items-center">
              <TrendingUpIcon className="h-4 w-4 mr-1" />
              5% from last month
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-gray-600">Active Companies</p>
              <p className="text-4xl font-bold text-gray-800 mt-2">{analytics.activeCompanies}</p>
            </div>
            <div className="p-4 rounded-xl bg-purple-100">
              <BusinessIcon className="text-purple-600 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600 flex items-center">
              <TrendingUpIcon className="h-4 w-4 mr-1" />
              2 new this month
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium text-gray-600">Completed Shifts</p>
              <p className="text-4xl font-bold text-gray-800 mt-2">{analytics.completedShifts}</p>
            </div>
            <div className="p-4 rounded-xl bg-orange-100">
              <WorkIcon className="text-orange-600 h-8 w-8" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-sm text-green-600 flex items-center">
              <TrendingUpIcon className="h-4 w-4 mr-1" />
              8% from last month
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 font-['Montserrat']">Employee Growth</h3>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-xl">
            <p className="text-lg text-gray-500">Chart will be implemented here</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 font-['Montserrat']">Shift Distribution</h3>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-xl">
            <p className="text-lg text-gray-500">Chart will be implemented here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage; 