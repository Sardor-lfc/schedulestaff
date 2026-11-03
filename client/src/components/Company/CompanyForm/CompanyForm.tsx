import React, { useState, useEffect } from 'react';
import { API_URL, readError } from '../../../utils/api';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, Globe, Calendar, Tag, Save, X } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../shared/ui/Card';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';
import SuccessModal from '../shared/modals/SuccessModal';
import LogoDropzone from './LogoDropzone';
import { validateCompanyForm } from './companyFormValidation';
import { CompanyFormData, ValidationErrors } from './types';
import { todayString } from '../../../utils/localDate';

const emptyForm: CompanyFormData = {
  companyName: '',
  companyCity: '',
  companyCountry: '',
  companyDate: '',
  companyCategory: ''
};

const CompanyForm: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CompanyFormData>(emptyForm);
  const [files, setFiles] = useState<FileList | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    const today = todayString();
    setFormData(prev => ({ ...prev, companyDate: today }));
  }, []);

  useEffect(() => {
    if (!files || !files[0]) return;
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result as string);
    reader.readAsDataURL(files[0]);
  }, [files]);

  const handleInputChange = (field: keyof CompanyFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleFilesSelected = (selected: FileList) => {
    setFiles(selected);
    if (errors.file) setErrors(prev => ({ ...prev, file: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors = validateCompanyForm(formData, files);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const body = new FormData();
      Object.entries(formData).forEach(([key, value]) => body.append(key, value));
      if (files?.[0]) body.append('file', files[0]);

      const response = await fetch(`${API_URL}/companies`, {
        method: 'POST',
        body,
        credentials: 'include',
      });

      if (response.ok) {
        setModalOpen(true);
      } else {
        const data = await response.json().catch(() => null);
        throw new Error(readError(data, 'Failed to register company'));
      }
    } catch (err) {
      console.error('Error submitting company:', err);
      alert(err instanceof Error ? err.message : 'An error occurred while registering the company');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-4 pb-8 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in-50 duration-500">
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-semibold">Company Registration</CardTitle>
            <CardDescription>Create a new company profile in your portfolio</CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6 p-6">
              <Input
                label="Company Name"
                icon={<Building2 className="w-4 h-4 text-gray-400" />}
                value={formData.companyName}
                onChange={handleInputChange('companyName')}
                placeholder="Enter company name"
                error={errors.companyName}
                required
                className="transition-all duration-200"
              />

              <LogoDropzone
                previewUrl={previewUrl}
                onFilesSelected={handleFilesSelected}
                errorMessage={errors.file}
              />

              <div className="space-y-4">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="City"
                    icon={<MapPin className="w-4 h-4 text-gray-400" />}
                    value={formData.companyCity}
                    onChange={handleInputChange('companyCity')}
                    placeholder="Enter city"
                    error={errors.companyCity}
                    required
                  />
                  <Input
                    label="Country"
                    icon={<Globe className="w-4 h-4 text-gray-400" />}
                    value={formData.companyCountry}
                    onChange={handleInputChange('companyCountry')}
                    placeholder="Enter country"
                    error={errors.companyCountry}
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Company Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Category"
                    icon={<Tag className="w-4 h-4 text-gray-400" />}
                    value={formData.companyCategory}
                    onChange={handleInputChange('companyCategory')}
                    placeholder="e.g., Technology, Healthcare"
                    error={errors.companyCategory}
                    required
                  />
                  <Input
                    label="Registration Date"
                    icon={<Calendar className="w-4 h-4 text-gray-400" />}
                    type="date"
                    value={formData.companyDate}
                    onChange={handleInputChange('companyDate')}
                    error={errors.companyDate}
                    required
                  />
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 p-4 sm:p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/companyshow')}
                className="flex items-center gap-2 hover:scale-[1.02] transition-transform"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 hover:scale-[1.02] transition-all shadow-sm hover:shadow-md"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Create Company
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <SuccessModal
        open={modalOpen}
        handleClose={() => {
          setModalOpen(false);
          navigate('/companyshow');
        }}
      />
    </div>
  );
};

export default CompanyForm;
