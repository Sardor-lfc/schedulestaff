import React, { useEffect, useState } from 'react';
import BusinessIcon from '@mui/icons-material/Business';
import ImageIcon from '@mui/icons-material/Image';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PublicIcon from '@mui/icons-material/Public';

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
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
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
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-reverse"></div>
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
      icon: BusinessIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      change: "+12%"
    },
    {
      title: "Active Regions",
      value: uniqueCities,
      icon: PublicIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      change: "+8%"
    },
    {
      title: "Categories",
      value: uniqueCategories,
      icon: CategoryIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      change: "+5%"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Companies Directory
          </h1>
          <p className="text-slate-600 text-lg">
            {companyCount} {companyCount === 1 ? 'Company' : 'Companies'} registered in the system
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="group bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-emerald-600 flex items-center">
                  <TrendingUpIcon className="h-4 w-4 mr-1" />
                  {stat.change}
                </p>
                <p className="text-xs text-slate-500">vs last month</p>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
              <p className="text-slate-600 font-medium">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Companies Table */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden">
        <div className="p-6 border-b border-white/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <BusinessIcon className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Companies List</h2>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-100 rounded-lg border border-blue-200">
              <BusinessIcon className="w-4 h-4 text-blue-600" />
              <span className="text-blue-700 font-semibold text-sm">{companyCount} Active</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <BusinessIcon className="mr-2 text-blue-600" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <LocationOnIcon className="mr-2 text-emerald-600" />
                    Location
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <CategoryIcon className="mr-2 text-purple-600" />
                    Category
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <CalendarTodayIcon className="mr-2 text-orange-600" />
                    Registered Date
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((company, index) => (
                <tr key={company._id} 
                    className="transition-all duration-200 hover:bg-blue-50/50 group">
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        {company.companyPhoto ? (
                          <img
                            src={`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${company.companyPhoto}`}
                            alt={company.companyName}
                            className="h-14 w-14 rounded-xl object-cover shadow-lg border-2 border-white group-hover:shadow-xl transition-all duration-200"
                          />
                        ) : (
                          <div className="h-14 w-14 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg group-hover:shadow-xl transition-all duration-200">
                            <ImageIcon className="h-7 w-7 text-white" />
                          </div>
                        )}
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white"></div>
                      </div>
                      <div>
                        <span className="text-lg font-bold text-slate-800 group-hover:text-blue-700 transition-colors duration-200">
                          {company.companyName}
                        </span>
                        <div className="text-sm text-slate-500">Company #{index + 1}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center space-x-2">
                      <LocationOnIcon className="w-4 h-4 text-emerald-600" />
                      <span className="text-slate-700 font-medium">{company.companyCity}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <span className="px-3 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border border-purple-200">
                      {company.companyCategory}
                    </span>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center space-x-2">
                      <CalendarTodayIcon className="w-4 h-4 text-orange-600" />
                      <span className="text-slate-700 font-medium">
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
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full flex items-center justify-center">
              <BusinessIcon className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No Companies Found</h3>
            <p className="text-slate-600 mb-6">
              Start building your company directory by adding your first company.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompaniesPage;
