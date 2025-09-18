import React, { useEffect, useState } from 'react';
import { Building2, Image, MapPin, Tag, Calendar, TrendingUp, Globe } from 'lucide-react';

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyDate?: string;
  companyCategory: string;
  companyPhoto?: string;
}

const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setCompanies(data);
        setCompanyCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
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

  const uniqueCategories = Array.from(new Set(companies.map(company => company.companyCategory))).length;
  const uniqueCities = Array.from(new Set(companies.map(company => company.companyCity))).length;

  const stats = [
    {
      title: "Total Companies",
      value: companyCount,
      icon: Building2,
      change: "+12%"
    },
    {
      title: "Active Regions",
      value: uniqueCities,
      icon: Globe,
      change: "+8%"
    },
    {
      title: "Categories",
      value: uniqueCategories,
      icon: Tag,
      change: "+5%"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900 dark:text-white mb-2">
            Companies Directory
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {companyCount} {companyCount === 1 ? 'Company' : 'Companies'} registered in the system
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

      {/* Companies Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <Building2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Companies List</h2>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <Building2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">{companyCount} Active</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Building2 className="mr-2 w-4 h-4" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <MapPin className="mr-2 w-4 h-4" />
                    Location
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Tag className="mr-2 w-4 h-4" />
                    Category
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                    <Calendar className="mr-2 w-4 h-4" />
                    Registered Date
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {companies.map((company, index) => (
                <tr key={company._id}
                    className="transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 group">
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        {company.companyPhoto ? (
                          <img
                            src={`${process.env.REACT_APP_SERVER_URL}/${company.companyPhoto}`}
                            alt={company.companyName}
                            className="h-14 w-14 rounded-xl object-cover shadow-sm border border-gray-200 dark:border-gray-600"
                          />
                        ) : (
                          <div className="h-14 w-14 rounded-xl flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                            <Image className="h-7 w-7" />
                          </div>
                        )}
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                      </div>
                      <div>
                        <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                          {company.companyName}
                        </span>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Company #{index + 1}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium">{company.companyCity}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <span className="px-3 py-1.5 rounded-full text-sm font-medium bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300">
                      {company.companyCategory}
                    </span>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                      <span className="text-gray-700 dark:text-gray-300 font-medium">
                        {company.companyDate || 'N/A'}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {companies.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <Building2 className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Companies Found</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start building your company directory by adding your first company.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompaniesPage;
