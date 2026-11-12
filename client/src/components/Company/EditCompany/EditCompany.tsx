import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, MapPin, Globe, Calendar, Tag, Save, X, AlertCircle, ArrowLeft } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../shared/ui/Card';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';
import SuccessModal from '../shared/modals/SuccessModal';
import LogoUpload from './LogoUpload';
import LocationsPanel from './LocationsPanel';
import { validateCompanyForm } from './editCompanyValidation';
import { CompanyData, ValidationErrors } from './types';
import { useCompany } from '../queries';
import { Skeleton } from '../../ui/skeleton';
import { API_URL, readError } from '../../../utils/api';

const emptyCompany: CompanyData = {
  companyName: '',
  companyPhoto: '',
  companyCity: '',
  companyCountry: '',
  companyDate: '',
  companyCategory: '',
};

const EditCompany: React.FC = () => {
  const { companyId } = useParams<{ companyId: string }>();
  const navigate = useNavigate();

  const { data: company, isPending, error: loadError } = useCompany(companyId);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [files, setFiles] = useState<FileList | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState<CompanyData>(emptyCompany);

  // fill the form once, then it belongs to whoever is typing
  useEffect(() => {
    if (!company) return;
    setCompanyData(company);
    if (company.companyPhoto) {
      setPreviewUrl(`${process.env.REACT_APP_SERVER_URL}/${company.companyPhoto}`);
    }
  }, [company]);

  useEffect(() => {
    if (loadError) setError('Failed to load company data. Try again.');
  }, [loadError]);

  useEffect(() => {
    if (!files || !files[0]) return;
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(files[0]);
  }, [files]);

  const handleInputChange = (field: keyof CompanyData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCompanyData(prev => ({ ...prev, [field]: e.target.value }));
    if (validationErrors[field as keyof ValidationErrors]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFilesSelected = (selected: FileList) => {
    setFiles(selected);
    if (validationErrors.file) {
      setValidationErrors(prev => ({ ...prev, file: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const errors = validateCompanyForm(companyData, files);
    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      // locations is a list with its own save buttons, skip it here
      Object.entries(companyData).forEach(([key, value]) => {
        if (typeof value === 'string') formData.append(key, value);
      });
      if (files?.[0]) formData.append('file', files[0]);

      const response = await fetch(
        `${API_URL}/companies/${companyId}`,
        { method: 'PUT', body: formData, credentials: 'include' }
      );

      if (response.ok) {
        setSuccessModalOpen(true);
      } else {
        const errorData = await response.json().catch(() => null);
        setError(readError(errorData, 'Failed to update company'));
      }
    } catch (err) {
      console.error('Error updating company:', err);
      setError('Failed to update company. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-4 pb-8 md:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Skeleton className="h-7 w-48" />
          </div>
          <Card className="p-6 space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-72" />
            </div>
            <Skeleton className="h-32 w-full rounded-xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <Skeleton className="h-10 w-32 rounded-lg" />
              <Skeleton className="h-10 w-24 rounded-lg" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-4 pb-8 md:px-8">
      <div className="max-w-4xl mx-auto">
        {/* back button */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/companyshow')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Companies
          </Button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Edit Company</h1>
          <p className="text-base text-gray-500 dark:text-gray-400">Update your company information</p>
        </div>

        {/* error banner */}
        {error && (
          <Card className="border-red-200 bg-red-50 mb-6">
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

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-xl font-semibold">Update Company</CardTitle>
                <CardDescription>Modify your company profile information</CardDescription>
              </div>
            </div>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6 p-6">
              <Input
                label="Company Name"
                icon={<Building2 className="w-4 h-4" />}
                value={companyData.companyName}
                onChange={handleInputChange('companyName')}
                placeholder="Enter company name"
                error={validationErrors.companyName}
                required
              />

              <LogoUpload
                previewUrl={previewUrl}
                onFilesSelected={handleFilesSelected}
                errorMessage={validationErrors.file}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="City"
                  icon={<MapPin className="w-4 h-4" />}
                  value={companyData.companyCity}
                  onChange={handleInputChange('companyCity')}
                  placeholder="Enter city"
                  error={validationErrors.companyCity}
                  required
                />
                <Input
                  label="Country"
                  icon={<Globe className="w-4 h-4" />}
                  value={companyData.companyCountry}
                  onChange={handleInputChange('companyCountry')}
                  placeholder="Enter country"
                  error={validationErrors.companyCountry}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Category"
                  icon={<Tag className="w-4 h-4" />}
                  value={companyData.companyCategory}
                  onChange={handleInputChange('companyCategory')}
                  placeholder="e.g., Technology, Healthcare, Finance"
                  error={validationErrors.companyCategory}
                  required
                />
                <Input
                  label="Registration Date"
                  icon={<Calendar className="w-4 h-4" />}
                  type="date"
                  value={companyData.companyDate}
                  onChange={handleInputChange('companyDate')}
                  error={validationErrors.companyDate}
                  required
                />
              </div>
            </CardContent>

            <CardFooter className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/companyshow')}
                className="flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Update Company
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {companyId && <LocationsPanel companyId={companyId} locations={companyData.locations || []} />}
      </div>

      <SuccessModal
        open={successModalOpen}
        handleClose={() => {
          setSuccessModalOpen(false);
          navigate('/companyshow');
        }}
        title="Company Updated!"
        message="Your company information has been successfully updated."
        buttonText="Continue"
      />
    </div>
  );
};

export default EditCompany;
