import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Edit,
  Building2,
  MapPin,
  Tag,
  Calendar,
  Plus,
  TrendingUp,
  Globe,
  Filter,
  Search,
  Menu,
  X,
  AlertCircle
} from 'lucide-react';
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
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      change: "+12%",
      trend: "up"
    },
    {
      title: "Active Regions",
      value: Array.from(new Set(companies.map(comp => comp.companyCity))).length,
      icon: Globe,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
      change: "+8%",
      trend: "up"
    },
    {
      title: "Categories",
      value: Array.from(new Set(companies.map(comp => comp.companyCategory))).length,
      icon: Tag,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      change: "+5%",
      trend: "up"
    },
    {
      title: "Growth Rate",
      value: "18%",
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      change: "+15%",
      trend: "up"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 font-['Inter'] antialiased pt-16">
      {/* Top Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-slate-200 dark:border-gray-700 p-4 lg:p-6 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white">
                Companies
              </h1>
              <p className="mt-1 text-base text-slate-500 dark:text-gray-400">Manage your business portfolio</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Filter Button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex items-center gap-2 px-4 py-2.5 text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-gray-700 hover:bg-slate-200 dark:hover:bg-gray-600 rounded-xl transition-all hover:scale-[1.02] text-base font-medium"
            >
              <Filter className="w-5 h-5" />
              <span>Filters</span>
            </button>

            {/* Company Count */}
            <div className="flex items-center space-x-2 px-4 py-2.5 bg-slate-100 dark:bg-gray-700 rounded-xl">
              <Building2 className="w-5 h-5 text-slate-600 dark:text-gray-400" />
              <span className="text-slate-700 dark:text-gray-300 font-medium text-base">{filteredCompanies.length} Companies</span>
            </div>

            {/* Add Company Button */}
            <Link
              to="/form"
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-all hover:scale-[1.02] hover:shadow-md text-base"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Add Company</span>
              <span className="sm:hidden">Add</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="flex min-h-screen">
        {/* Filter Sidebar - Slide in from left */}
        <div className={`fixed inset-y-0 left-0 top-16 z-50 w-80 bg-white dark:bg-gray-800 border-r border-slate-200 dark:border-gray-700 shadow-lg transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Filter className="w-5 h-5 text-slate-600 dark:text-gray-400" />
              Filter Companies
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 text-slate-400 dark:text-gray-500 hover:text-slate-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 overflow-y-auto" style={{ height: 'calc(100vh - 140px)' }}>
            {/* Search Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                Search Companies
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Search by name or city..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-11 pr-3 py-2.5 text-sm border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Filter Controls */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                  Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all text-slate-900 dark:text-white"
                >
                  {uniqueCategories.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                  City
                </label>
                <select
                  value={cityFilter}
                  onChange={(e) => setCityFilter(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all text-slate-900 dark:text-white"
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
              className="w-full px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-gray-300 bg-slate-100 dark:bg-gray-700 hover:bg-slate-200 dark:hover:bg-gray-600 rounded-xl transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 top-16"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <div className="flex-1 w-full">

          <div className="p-4 lg:p-6 space-y-6">
            {/* Error Alert */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start space-x-3 shadow-sm">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-red-900">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-red-600 hover:bg-red-100 rounded-lg p-1 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Companies Results */}
            <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                  Directory ({filteredCompanies.length})
                </h3>
                <div className="flex items-center space-x-2 px-4 py-2 bg-slate-100 dark:bg-gray-700 rounded-xl">
                  <Building2 className="w-5 h-5 text-slate-600 dark:text-gray-400" />
                  <span className="text-slate-700 dark:text-gray-300 font-medium text-base">{filteredCompanies.length} Active</span>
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
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredCompanies.map((company) => (
                    <div
                      key={company._id}
                      className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
                    >
                      {/* Company Header */}
                      <div className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-100 dark:bg-gray-700 flex items-center justify-center">
                              {company.companyPhoto ? (
                                <img
                                  src={`/${company.companyPhoto}`}
                                  alt={company.companyName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Building2 className="w-6 h-6 text-slate-400 dark:text-gray-500" />
                              )}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-base font-semibold text-slate-900 dark:text-white truncate">{company.companyName}</h4>
                            <div className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-gray-700 text-slate-700 dark:text-gray-300 mt-1">
                              <Tag className="w-3 h-3 mr-1" />
                              {company.companyCategory}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Company Details */}
                      <div className="px-4 pb-3 space-y-1.5">
                        <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-gray-400">
                          <MapPin className="w-4 h-4" />
                          <span className="truncate">{company.companyCity}</span>
                        </div>

                        <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-gray-400">
                          <Calendar className="w-4 h-4" />
                          <span>{company.companyDate || company.companyRegisteredDate}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="px-4 pb-4 flex gap-2 border-t border-slate-200 dark:border-gray-700 pt-3">
                        <button
                          onClick={() => navigate(`/edit-company/${company._id}`)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white bg-slate-50 dark:bg-gray-700 hover:bg-slate-100 dark:hover:bg-gray-600 border border-slate-200 dark:border-gray-600 hover:border-slate-300 dark:hover:border-gray-500 text-sm font-medium rounded-lg transition-all hover:scale-[1.02]"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleOpenModal(company)}
                          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 border border-red-200 dark:border-red-800 hover:border-red-300 dark:hover:border-red-700 text-sm font-medium rounded-lg transition-all hover:scale-[1.02]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
                    <Building2 className="w-10 h-10 text-slate-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">No Companies Found</h3>
                  <p className="text-base text-slate-500 dark:text-gray-400 mb-8 max-w-md mx-auto">
                    {searchFilter || categoryFilter !== 'All' || cityFilter !== 'All'
                      ? 'Try adjusting your filters or add a new company.'
                      : 'Start building your company portfolio by adding your first company.'}
                  </p>
                  <Link
                    to="/form"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-all hover:scale-[1.02] hover:shadow-md"
                  >
                    <Plus className="w-5 h-5" />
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
