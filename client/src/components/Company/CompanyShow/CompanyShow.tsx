import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Plus, Menu, X, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../shared/ui/Card';
import { Button } from '../shared/ui/Button';
import ConfirmationModal from '../shared/modals/ConfirmationModal';
import CompanyFilters from './CompanyFilters';
import CompanyStats from './CompanyStats';
import CompanyCard from './CompanyCard';
import { Company } from './types';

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
        if (Array.isArray(data)) setCompanies(data);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to fetch companies');
      }
    } catch (err) {
      console.error('Error fetching companies:', err);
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
        headers: { 'Content-Type': 'application/json' },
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
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to delete company. Please try again.');
      setModalOpen(false);
    }
  };

  useEffect(() => {
    getAllCompanies();
  }, []);

  const filteredCompanies = useMemo(() => companies.filter(c => {
    const q = searchFilter.toLowerCase();
    const matchesSearch = c.companyName.toLowerCase().includes(q) || c.companyCity.toLowerCase().includes(q);
    const matchesCategory = categoryFilter === 'All' || c.companyCategory === categoryFilter;
    const matchesCity = cityFilter === 'All' || c.companyCity === cityFilter;
    return matchesSearch && matchesCategory && matchesCity;
  }), [companies, searchFilter, categoryFilter, cityFilter]);

  const uniqueCategories = useMemo(
    () => ['All', ...Array.from(new Set(companies.map(c => c.companyCategory)))],
    [companies]
  );
  const uniqueCities = useMemo(
    () => ['All', ...Array.from(new Set(companies.map(c => c.companyCity)))],
    [companies]
  );

  const resetFilters = () => {
    setSearchFilter('');
    setCategoryFilter('All');
    setCityFilter('All');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
      <div className="flex min-h-screen">
        <CompanyFilters
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          search={searchFilter}
          onSearchChange={setSearchFilter}
          category={categoryFilter}
          onCategoryChange={setCategoryFilter}
          city={cityFilter}
          onCityChange={setCityFilter}
          categories={uniqueCategories}
          cities={uniqueCities}
          onReset={resetFilters}
        />

        {/* mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex-1 lg:ml-0">
          {/* sticky header */}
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
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Companies</h1>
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

            <CompanyStats
              totalCompanies={companies.length}
              regionCount={uniqueCities.length - 1}
              categoryCount={uniqueCategories.length - 1}
            />

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl font-semibold">Company Directory</CardTitle>
                    <CardDescription>{filteredCompanies.length} companies found</CardDescription>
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
                      <CompanyCard
                        key={company._id}
                        company={company}
                        onEdit={(id) => navigate(`/edit-company/${id}`)}
                        onDelete={(c) => {
                          setCompanyToDelete(c);
                          setModalOpen(true);
                        }}
                      />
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
        onClose={() => {
          setModalOpen(false);
          setCompanyToDelete(null);
        }}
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
