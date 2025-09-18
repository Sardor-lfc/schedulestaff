import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import BusinessIcon from '@mui/icons-material/Business';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import CategoryIcon from '@mui/icons-material/Category';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PublicIcon from '@mui/icons-material/Public';
import FilterListIcon from '@mui/icons-material/FilterList';
import SearchIcon from '@mui/icons-material/Search';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ConfirmationModal from './modals/ConfirmationModal';

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
}

interface CompanyShowProps {
  theme: string;
}

function CompanyShow({ theme }: CompanyShowProps) {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getAllCompanies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/companyshow', {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setCompanies(data);
          setCompanyCount(data.length);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch companies');
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
      setError('Failed to connect to server. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const deleteCompany = async (_id: string) => {
    try {
      setError(null);
      const response = await fetch(`/companyshow/${_id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (response.ok) {
        setModalOpen(false);
        getAllCompanies();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to delete company');
        setModalOpen(false);
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Failed to delete company. Please try again.');
      setModalOpen(false);
    }
  };

  const handleOpenModal = (company: Company) => {
    setCompanyToDelete(company);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setCompanyToDelete(null);
  };


  useEffect(() => {
    getAllCompanies();
  }, []);

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.companyName.toLowerCase().includes(searchFilter.toLowerCase()) ||
                         company.companyCity.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || company.companyCategory === categoryFilter;
    const matchesCity = cityFilter === 'All' || company.companyCity === cityFilter;
    return matchesSearch && matchesCategory && matchesCity;
  });

  const uniqueCategories = ['All', ...Array.from(new Set(companies.map(company => company.companyCategory)))];
  const uniqueCities = ['All', ...Array.from(new Set(companies.map(company => company.companyCity)))];

  const stats = [
    {
      title: "Total Companies",
      value: companyCount,
      icon: BusinessIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      change: "+12%",
      trend: "up"
    },
    {
      title: "Active Regions",
      value: Array.from(new Set(companies.map(comp => comp.companyCity))).length,
      icon: PublicIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      change: "+8%",
      trend: "up"
    },
    {
      title: "Categories",
      value: Array.from(new Set(companies.map(comp => comp.companyCategory))).length,
      icon: CategoryIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      change: "+5%",
      trend: "up"
    },
    {
      title: "Growth Rate",
      value: "18%",
      icon: TrendingUpIcon,
      gradient: "from-orange-500 to-amber-600",
      bgGradient: "from-orange-50 to-amber-100",
      change: "+15%",
      trend: "up"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-['Inter'] antialiased">

      <div className="flex min-h-screen">
        {/* Left Sidebar - Filters */}
        <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center">
              <FilterListIcon className="w-5 h-5 mr-2 text-slate-600" />
              Filters
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Search Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Search Companies
              </label>
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name or city..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Filter Controls */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                >
                  {uniqueCategories.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  City
                </label>
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                >
                  {uniqueCities.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reset Filters Button */}
            <button
              onClick={() => {
                setSearchFilter('');
                setCategoryFilter('All');
                setCityFilter('All');
              }}
              className="w-full px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          {/* Top Header */}
          <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b border-slate-200 p-4 lg:p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <MenuIcon className="w-5 h-5" />
                </button>

                <div>
                  <h1 className="text-2xl lg:text-3xl font-semibold text-slate-900">
                    Companies
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">Manage your business portfolio</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-100 rounded-lg">
                  <BusinessIcon className="w-4 h-4 text-slate-600" />
                  <span className="text-slate-700 font-medium text-sm">{filteredCompanies.length} Companies</span>
                </div>

                <Link
                  to="/form"
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors text-sm"
                >
                  <AddBusinessIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Company</span>
                  <span className="sm:hidden">Add</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* Error Alert */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
                <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-red-600 text-xs font-bold">!</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-red-600 transition-colors"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-slate-100 rounded-lg">
                      <stat.icon className="w-5 h-5 text-slate-600" />
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-emerald-600">{stat.change}</p>
                      <p className="text-xs text-slate-500">vs last month</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl font-semibold text-slate-900">{stat.value}</h3>
                    <p className="text-sm text-slate-600">{stat.title}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Companies Results */}
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  Directory ({filteredCompanies.length})
                </h3>
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-100 rounded-lg">
                  <BusinessIcon className="w-4 h-4 text-slate-600" />
                  <span className="text-slate-700 font-medium text-sm">{filteredCompanies.length} Active</span>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center items-center h-64" data-testid="loading-spinner">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-reverse"></div>
                  </div>
                </div>
              ) : filteredCompanies.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredCompanies.map((company) => (
                    <div
                      key={company._id}
                      className="bg-white border border-slate-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                    >
                      {/* Company Header */}
                      <div className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
                              {company.companyPhoto ? (
                                <img
                                  src={`/${company.companyPhoto}`}
                                  alt={company.companyName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <BusinessIcon className="w-6 h-6 text-slate-400" />
                              )}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-base font-semibold text-slate-900 truncate">{company.companyName}</h4>
                            <div className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 mt-1">
                              <CategoryIcon className="w-3 h-3 mr-1" />
                              {company.companyCategory}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Company Details */}
                      <div className="px-4 pb-4 space-y-2">
                        <div className="flex items-center space-x-2 text-sm text-slate-600">
                          <LocationCityIcon className="w-4 h-4" />
                          <span className="truncate">{company.companyCity}</span>
                        </div>

                        <div className="flex items-center space-x-2 text-sm text-slate-600">
                          <CalendarTodayIcon className="w-4 h-4" />
                          <span>{company.companyDate || company.companyRegisteredDate}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="px-4 pb-4 flex justify-between border-t border-slate-200 pt-3">
                        <button
                          onClick={() => navigate(`/edit-company/${company._id}`)}
                          className="flex items-center space-x-1 px-3 py-1.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 text-sm font-medium rounded-md transition-colors"
                        >
                          <EditIcon className="w-4 h-4" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleOpenModal(company)}
                          className="flex items-center space-x-1 px-3 py-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 text-sm font-medium rounded-md transition-colors"
                        >
                          <DeleteIcon className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                    <BusinessIcon className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">No Companies Found</h3>
                  <p className="text-slate-600 mb-6">
                    {searchFilter || categoryFilter !== 'All' || cityFilter !== 'All'
                      ? 'Try adjusting your filters or add a new company.'
                      : 'Start building your company portfolio by adding your first company.'}
                  </p>
                  <Link
                    to="/form"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <AddBusinessIcon className="w-4 h-4" />
                    Add First Company
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>


      <ConfirmationModal
        open={modalOpen}
        onClose={handleCloseModal}
        onConfirm={() => companyToDelete && deleteCompany(companyToDelete._id)}
        companyName={companyToDelete?.companyName}
      />
    </div>
  );
}

export default CompanyShow;
