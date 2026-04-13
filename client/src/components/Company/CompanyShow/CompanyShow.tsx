import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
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
  Edit,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../shared/ui/Card';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';
import ConfirmationModal from '../shared/modals/ConfirmationModal';

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyCountry: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
}

interface CompanyShowProps {
  theme?: string;
}

const CompanyShow: React.FC<CompanyShowProps> = ({ theme }) => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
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
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setCompanies(data);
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
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow/${_id}`, {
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
      value: companies.length,
      icon: Building2,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Active Regions",
      value: Array.from(new Set(companies.map(comp => comp.companyCity))).length,
      icon: Globe,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      title: "Categories",
      value: Array.from(new Set(companies.map(comp => comp.companyCategory))).length,
      icon: Tag,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Growth Rate",
      value: "18%",
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="flex min-h-screen">
        {/* Sidebar - Filters */}
        <div className={`fixed inset-y-0 left-0 z-50 w-72 pt-20 lg:pt-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-sm transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-600" />
              Filters
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          <div className="p-6 space-y-6">
            {/* Search Filter */}
            <Input
              label="Search Companies"
              icon={<Search className="w-4 h-4" />}
              placeholder="Search by name or city..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            />

            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors"

              >
                {uniqueCategories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* City Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">City</label>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors"

              >
                {uniqueCities.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Filters */}
            <Button
              variant="outline"
              onClick={() => {
                setSearchFilter('');
                setCategoryFilter('All');
                setCityFilter('All');
              }}
              className="w-full"
            >
              Reset Filters
            </Button>
          </div>
        </div>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <div className="flex-1 lg:ml-0">
          {/* Header */}
          <div className="sticky top-20 z-30 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 lg:p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden"
                >
                  <Menu className="w-5 h-5" />
                </Button>

                <div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Companies
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Manage your business portfolio</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl">
                  <Building2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                    {filteredCompanies.length} Companies
                  </span>
                </div>

                <Button
                  onClick={() => navigate('/form')}
                  className="flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Add Company</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="p-4 lg:p-6 space-y-6">
            {/* Error Alert */}
            {error && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-red-900">Error</h3>
                      <p className="text-sm text-red-700 mt-1">{error}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setError(null)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-100"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <Card key={index} className="hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl ${stat.bgColor} dark:bg-opacity-20`}>
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Companies Grid */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-semibold">Company Directory</CardTitle>
                    <CardDescription>
                      {filteredCompanies.length} companies found
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl">
                    <Building2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    <span className="text-gray-700 dark:text-gray-300 font-medium text-sm">
                      {filteredCompanies.length} Active
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {loading ? (
                  <div className="flex justify-center items-center h-64">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                  </div>
                ) : filteredCompanies.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredCompanies.map((company) => (
                      <Card key={company._id} className="hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                        <CardContent className="p-6">
                          {/* Company Header */}
                          <div className="flex items-center gap-3 mb-4">
                            <div className="relative">
                              <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                {company.companyPhoto ? (
                                  <img
                                    src={`${process.env.REACT_APP_SERVER_URL}/${company.companyPhoto}`}
                                    alt={company.companyName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Building2 className="w-5 h-5 text-gray-400" />
                                )}
                              </div>
                              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-base font-semibold text-gray-900 dark:text-white truncate">
                                {company.companyName}
                              </h4>
                              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 mt-1">
                                <Tag className="w-3 h-3" />
                                {company.companyCategory}
                              </div>
                            </div>
                          </div>

                          {/* Company Details */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <MapPin className="w-4 h-4" />
                              <span>{company.companyCity}, {company.companyCountry}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Calendar className="w-4 h-4" />
                              <span>{company.companyDate || company.companyRegisteredDate}</span>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigate(`/edit-company/${company._id}`)}
                              className="flex-1 flex items-center justify-center gap-1.5"
                            >
                              <Edit className="w-4 h-4" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleOpenModal(company)}
                              className="flex-1 flex items-center justify-center gap-1.5"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                      <Building2 className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">No Companies Found</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">
                      {searchFilter || categoryFilter !== 'All' || cityFilter !== 'All'
                        ? 'Try adjusting your filters or add a new company.'
                        : 'Start building your company portfolio by adding your first company.'}
                    </p>
                    <Button
                      onClick={() => navigate('/form')}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add First Company
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <ConfirmationModal
        open={modalOpen}
        onClose={handleCloseModal}
        onConfirm={() => companyToDelete && deleteCompany(companyToDelete._id)}
        companyName={companyToDelete?.companyName}
        title="Delete Company"
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default CompanyShow;