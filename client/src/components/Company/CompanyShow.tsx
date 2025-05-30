import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, Button, TextField, CircularProgress } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import BusinessIcon from '@mui/icons-material/Business';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import CategoryIcon from '@mui/icons-material/Category';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PublicIcon from '@mui/icons-material/Public';
import AssessmentIcon from '@mui/icons-material/Assessment';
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
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState<Company | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getAllCompanies = async () => {
    try {
      setLoading(true);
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

  const deleteCompany = async (_id: string) => {
    try {
      await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow/${_id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      setModalOpen(false);
      getAllCompanies();
    } catch (error) {
      console.error('Error:', error);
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

  const handleOpenEditModal = (company: Company) => {
    setCompanyToEdit(company);
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setCompanyToEdit(null);
  };

  const handleEditCompany = async () => {
    if (!companyToEdit) return;

    try {
      await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow/${companyToEdit._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyToEdit),
      });
      getAllCompanies();
      handleCloseEditModal();
    } catch (error) {
      console.error('Error updating company:', error);
    }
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 transition-all duration-500" 
         style={{ backgroundColor: 'var(--bg-color)' }}>
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-40 -left-20 w-60 h-60 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="flex min-h-screen relative mt-2.5">
        {/* Left Sidebar - Filters */}
        <div className={`fixed inset-y-0 left-0 z-50 w-80 backdrop-blur-xl shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`} style={{ 
          backgroundColor: 'var(--bg-color)', 
          borderRightColor: 'var(--border-color)',
          borderRightWidth: '1px'
        }}>
          <div className="flex items-center justify-between p-6" style={{ borderBottomColor: 'var(--border-color)', borderBottomWidth: '1px' }}>
            <h2 className="text-xl font-bold flex items-center" style={{ color: 'var(--text-color)' }}>
              <FilterListIcon className="w-6 h-6 mr-3 text-blue-600" />
              Smart Filters
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 hover:opacity-70 transition-opacity duration-200"
              style={{ color: 'var(--text-color)' }}
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Search Filter */}
            <div className="space-y-2">
              <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-slate-500 to-slate-600">
                  <SearchIcon className="w-3 h-3 text-white" />
                </div>
                <span>Search Companies</span>
              </label>
              <input
                type="text"
                placeholder="Search by name or city..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full px-3 py-2 backdrop-blur-sm rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                style={{ 
                  backgroundColor: 'var(--bg-color)', 
                  color: 'var(--text-color)',
                  borderColor: 'var(--border-color)',
                  borderWidth: '1px'
                }}
              />
            </div>

            {/* Filter Controls */}
            <div className="space-y-4">
              {[
                { 
                  icon: CategoryIcon, 
                  name: 'category', 
                  label: 'Category', 
                  options: uniqueCategories,
                  value: categoryFilter,
                  setValue: setCategoryFilter,
                  gradient: 'from-purple-500 to-purple-600'
                },
                { 
                  icon: LocationCityIcon, 
                  name: 'city', 
                  label: 'City', 
                  options: uniqueCities,
                  value: cityFilter,
                  setValue: setCityFilter,
                  gradient: 'from-emerald-500 to-emerald-600'
                },
              ].map((filter) => (
                <div key={filter.name} className="space-y-2">
                  <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                    <div className={`p-1.5 rounded-lg bg-gradient-to-r ${filter.gradient}`}>
                      <filter.icon className="w-3 h-3 text-white" />
                    </div>
                    <span>{filter.label}</span>
                  </label>
                  <select
                    value={filter.value}
                    onChange={(e) => filter.setValue(e.target.value)}
                    className="w-full px-3 py-2 backdrop-blur-sm rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                    style={{ 
                      backgroundColor: 'var(--bg-color)', 
                      color: 'var(--text-color)',
                      borderColor: 'var(--border-color)',
                      borderWidth: '1px'
                    }}
                  >
                    {filter.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Reset Filters Button */}
            <button
              onClick={() => {
                setSearchFilter('');
                setCategoryFilter('All');
                setCityFilter('All');
              }}
              className="w-full px-4 py-2 bg-gradient-to-r from-slate-500 to-slate-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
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
          <div className="sticky top-0 z-30 backdrop-blur-xl p-4 lg:p-6 shadow-sm transition-all duration-300" 
               style={{ 
                 backgroundColor: 'var(--bg-color)', 
                 borderBottomColor: 'var(--border-color)',
                 borderBottomWidth: '1px'
               }}>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 rounded-lg hover:shadow-md transition-all duration-200"
                  style={{ color: 'var(--text-color)', backgroundColor: 'var(--bg-color)' }}
                >
                  <MenuIcon className="w-6 h-6" />
                </button>
                
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent" 
                      style={{ color: 'var(--text-color)' }}>
                    Company Portfolio
                  </h1>
                  <p className="mt-1 text-sm lg:text-base" style={{ color: 'var(--text-color)', opacity: 0.7 }}>Manage your business network</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-gradient-to-r from-emerald-50 to-teal-100 rounded-lg border border-emerald-200">
                  <BusinessIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold text-sm">{filteredCompanies.length} Companies</span>
                </div>
                
                <Link
                  to="/form"
                  className="flex items-center gap-2 px-4 lg:px-6 py-2 lg:py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 text-sm lg:text-base"
                >
                  <AddBusinessIcon className="w-4 h-4 lg:w-5 lg:h-5" />
                  <span className="hidden sm:inline">Add Company</span>
                  <span className="sm:hidden">Add</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div key={index} className="group backdrop-blur-xl rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2" 
                     style={{ 
                       backgroundColor: 'var(--bg-color)', 
                       borderColor: 'var(--border-color)',
                       borderWidth: '1px'
                     }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-2xl bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-emerald-600">{stat.change}</p>
                      <p className="text-xs" style={{ color: 'var(--text-color)', opacity: 0.6 }}>vs last month</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-2xl lg:text-3xl font-bold" style={{ color: 'var(--text-color)' }}>{stat.value}</h3>
                    <p className="font-medium" style={{ color: 'var(--text-color)', opacity: 0.8 }}>{stat.title}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Companies Results */}
            <div className="backdrop-blur-xl rounded-3xl p-6 shadow-xl transition-all duration-300" 
                 style={{ 
                   backgroundColor: 'var(--bg-color)', 
                   borderColor: 'var(--border-color)',
                   borderWidth: '1px'
                 }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold" style={{ color: 'var(--text-color)' }}>
                  Company Directory ({filteredCompanies.length})
                </h3>
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-100 rounded-lg border border-emerald-200">
                  <BusinessIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold text-sm">{filteredCompanies.length} Active</span>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-reverse"></div>
                  </div>
                </div>
              ) : filteredCompanies.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredCompanies.map((company) => (
                    <div
                      key={company._id}
                      className="group backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                      style={{ 
                        backgroundColor: 'var(--bg-color)', 
                        borderColor: 'var(--border-color)',
                        borderWidth: '1px'
                      }}
                    >
                      {/* Company Header */}
                      <div className="relative p-6 bg-gradient-to-r from-slate-50 to-blue-50">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                              {company.companyPhoto ? (
                                <img
                                  src={`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${company.companyPhoto}`}
                                  alt={company.companyName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <BusinessIcon className="w-7 h-7 text-white" />
                              )}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg font-bold truncate" style={{ color: 'var(--text-color)' }}>{company.companyName}</h4>
                            <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200`}>
                              <CategoryIcon className="w-3 h-3 mr-1" />
                              {company.companyCategory}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Company Details */}
                      <div className="p-6 pt-4 space-y-3">
                        <div className="flex items-center space-x-2 text-sm">
                          <LocationCityIcon className="w-4 h-4 text-emerald-600" />
                          <span className="truncate" style={{ color: 'var(--text-color)' }}>{company.companyCity}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2 text-sm">
                          <CalendarTodayIcon className="w-4 h-4 text-orange-600" />
                          <span style={{ color: 'var(--text-color)' }}>{company.companyDate || company.companyRegisteredDate}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="p-6 pt-0 flex justify-center space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(company)}
                          className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <EditIcon className="w-4 h-4" />
                          <span>Edit</span>
                        </button>
                        
                        <button
                          onClick={() => handleOpenModal(company)}
                          className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-semibold rounded-lg shadow hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                        >
                          <DeleteIcon className="w-4 h-4" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full flex items-center justify-center">
                    <BusinessIcon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-color)' }}>No Companies Found</h3>
                  <p className="mb-6" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
                    {searchFilter || categoryFilter !== 'All' || cityFilter !== 'All'
                      ? 'Try adjusting your filters or add a new company.'
                      : 'Start building your company portfolio by adding your first company.'}
                  </p>
                  <Link
                    to="/form"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <AddBusinessIcon className="w-5 h-5" />
                    Add First Company
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal 
        open={editModalOpen} 
        onClose={handleCloseEditModal}
        className="flex items-center justify-center p-4"
      >
        <div className="relative w-full max-w-md">
          {/* Background blur effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-3xl"></div>
          
          {/* Main modal container */}
          <div className="relative rounded-3xl shadow-2xl overflow-hidden" 
               style={{ 
                 backgroundColor: 'var(--bg-color)', 
                 borderColor: 'var(--border-color)',
                 borderWidth: '1px'
               }}>
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-center">
              <div className="flex items-center justify-center space-x-3 mb-2">
                <div className="p-2 bg-white/20 rounded-xl">
                  <EditIcon className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">Edit Company</h2>
              </div>
              <p className="text-blue-100">Update company information</p>
            </div>

            {/* Form */}
            {companyToEdit && (
              <form onSubmit={(e) => {
                e.preventDefault();
                handleEditCompany();
              }} className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                    <BusinessIcon className="w-4 h-4" />
                    <span>Company Name</span>
                  </label>
                  <input
                    type="text"
                    value={companyToEdit.companyName}
                    onChange={(e) => setCompanyToEdit({ ...companyToEdit, companyName: e.target.value })}
                    required
                    className="w-full px-4 py-3 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                    style={{ 
                      backgroundColor: 'var(--bg-color)', 
                      color: 'var(--text-color)',
                      borderColor: 'var(--border-color)',
                      borderWidth: '1px'
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                    <LocationCityIcon className="w-4 h-4" />
                    <span>City</span>
                  </label>
                  <input
                    type="text"
                    value={companyToEdit.companyCity}
                    onChange={(e) => setCompanyToEdit({ ...companyToEdit, companyCity: e.target.value })}
                    required
                    className="w-full px-4 py-3 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                    style={{ 
                      backgroundColor: 'var(--bg-color)', 
                      color: 'var(--text-color)',
                      borderColor: 'var(--border-color)',
                      borderWidth: '1px'
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                    <CategoryIcon className="w-4 h-4" />
                    <span>Category</span>
                  </label>
                  <input
                    type="text"
                    value={companyToEdit.companyCategory}
                    onChange={(e) => setCompanyToEdit({ ...companyToEdit, companyCategory: e.target.value })}
                    required
                    className="w-full px-4 py-3 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                    style={{ 
                      backgroundColor: 'var(--bg-color)', 
                      color: 'var(--text-color)',
                      borderColor: 'var(--border-color)',
                      borderWidth: '1px'
                    }}
                  />
                </div>

                <div className="flex justify-center gap-4 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseEditModal}
                    className="px-6 py-3 rounded-xl transition-colors duration-200 font-semibold"
                    style={{ color: 'var(--text-color)', backgroundColor: 'var(--bg-color)' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </Modal>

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
