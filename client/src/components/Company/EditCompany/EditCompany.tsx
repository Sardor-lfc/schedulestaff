import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Globe,
  Calendar,
  Tag,
  Upload,
  Save,
  X,
  ImageIcon,
  AlertCircle,
  ArrowLeft,
  CheckCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../shared/ui/Card';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';
import SuccessModal from '../shared/modals/SuccessModal';

interface ValidationErrors {
  companyName?: string;
  companyCity?: string;
  companyCountry?: string;
  companyCategory?: string;
  companyDate?: string;
  file?: string;
}

interface CompanyData {
  companyName: string;
  companyPhoto: string;
  companyCity: string;
  companyCountry: string;
  companyDate: string;
  companyCategory: string;
}

const EditCompany: React.FC = () => {
  const { companyId } = useParams<{ companyId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [companyData, setCompanyData] = useState<CompanyData>({
    companyName: '',
    companyPhoto: '',
    companyCity: '',
    companyCountry: '',
    companyDate: '',
    companyCategory: '',
  });

  useEffect(() => {
    const fetchCompanyData = async () => {
      if (!companyId) return;

      try {
        setLoading(true);
        setError(null);
        const response = await fetch(
          `${process.env.REACT_APP_SERVER_URL}/companyshow/${companyId}`,
          {
            credentials: 'include',
          }
        );

        if (response.ok) {
          const data = await response.json();
          setCompanyData(data);
          if (data.companyPhoto) {
            setPreviewUrl(`${process.env.REACT_APP_SERVER_URL}/${data.companyPhoto}`);
          }
        } else {
          const errorData = await response.json();
          setError(errorData.message || 'Failed to fetch company data');
        }
      } catch (error) {
        console.error('Error fetching company data:', error);
        setError('Failed to connect to server. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, [companyId]);

  useEffect(() => {
    if (files && files[0]) {
      const fileReader = new FileReader();
      fileReader.onload = () => {
        setPreviewUrl(fileReader.result as string);
      };
      fileReader.readAsDataURL(files[0]);
    }
  }, [files]);

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    if (!companyData.companyName.trim()) {
      errors.companyName = 'Company name is required';
    } else if (companyData.companyName.trim().length < 2) {
      errors.companyName = 'Company name must be at least 2 characters';
    } else if (companyData.companyName.trim().length > 100) {
      errors.companyName = 'Company name must be less than 100 characters';
    }

    if (!companyData.companyCity.trim()) {
      errors.companyCity = 'City is required';
    } else if (companyData.companyCity.trim().length < 2) {
      errors.companyCity = 'City must be at least 2 characters';
    }

    if (!companyData.companyCountry.trim()) {
      errors.companyCountry = 'Country is required';
    } else if (companyData.companyCountry.trim().length < 2) {
      errors.companyCountry = 'Country must be at least 2 characters';
    }

    if (!companyData.companyCategory.trim()) {
      errors.companyCategory = 'Category is required';
    } else if (companyData.companyCategory.trim().length < 2) {
      errors.companyCategory = 'Category must be at least 2 characters';
    }

    if (!companyData.companyDate) {
      errors.companyDate = 'Registration date is required';
    }

    if (files && files[0]) {
      const file = files[0];
      const maxSize = 10 * 1024 * 1024; // 10MB
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];

      if (file.size > maxSize) {
        errors.file = 'File size must be less than 10MB';
      }

      if (!allowedTypes.includes(file.type)) {
        errors.file = 'Only JPG, PNG, and GIF files are allowed';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field: keyof CompanyData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCompanyData(prev => ({ ...prev, [field]: e.target.value }));
    if (validationErrors[field as keyof ValidationErrors]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(e.target.files);
      if (validationErrors.file) {
        setValidationErrors(prev => ({ ...prev, file: undefined }));
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFiles(e.dataTransfer.files);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      Object.entries(companyData).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (files?.[0]) {
        formData.append('file', files[0]);
      }

      const response = await fetch(
        `${process.env.REACT_APP_SERVER_URL}/companyshow/${companyId}`,
        {
          method: 'PUT',
          body: formData,
          credentials: 'include',
        }
      );

      if (response.ok) {
        setSuccessModalOpen(true);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to update company');
      }
    } catch (error) {
      console.error('Error updating company:', error);
      setError('Failed to update company. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessModalOpen(false);
    navigate('/companyshow');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="p-8">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            <span className="text-lg font-medium">Loading company data...</span>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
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
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Edit Company
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
            Update your company information
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 mx-auto rounded-full"></div>
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="border-red-200 bg-red-50 mb-6">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setError(null)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Form */}
        <Card className="backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 shadow-2xl border-0">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <CardTitle className="text-3xl text-white">Update Company</CardTitle>
                <CardDescription className="text-blue-100">
                  Modify your company profile information
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6 p-8">
              {/* Company Name */}
              <Input
                label="Company Name"
                icon={<Building2 className="w-4 h-4" />}
                value={companyData.companyName}
                onChange={handleInputChange('companyName')}
                placeholder="Enter company name"
                error={validationErrors.companyName}
                required
              />

              {/* Logo Upload */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Company Logo
                </label>
                <div
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                    dragActive
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
                      : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />

                  {previewUrl ? (
                    <div className="space-y-4">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-24 h-24 object-cover rounded-xl mx-auto border-2 border-gray-200 dark:border-gray-700"
                      />
                      <p className="font-medium text-green-600 dark:text-green-400 flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Logo ready for upload!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-700 dark:text-gray-300">
                          Drop your logo here or click to browse
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Supports: JPG, PNG, GIF (Max 10MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {validationErrors.file && (
                  <p className="text-sm text-destructive">{validationErrors.file}</p>
                )}
              </div>

              {/* Location Fields */}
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

              {/* Category and Date */}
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

            <CardFooter className="flex justify-center gap-4 p-8 border-t border-gray-200 dark:border-gray-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/companyshow')}
                className="flex items-center gap-2 px-8"
              >
                <X className="w-5 h-5" />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Update Company
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <SuccessModal
        open={successModalOpen}
        handleClose={handleSuccessClose}
        title="Company Updated!"
        message="Your company information has been successfully updated."
        buttonText="Continue"
      />
    </div>
  );
};

export default EditCompany;