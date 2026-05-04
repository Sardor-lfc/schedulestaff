import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  CheckCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../shared/ui/Card';
import { Input } from '../shared/ui/Input';
import { Button } from '../shared/ui/Button';
import SuccessModal from '../shared/modals/SuccessModal';

interface CompanyFormData {
  companyName: string;
  companyCity: string;
  companyCountry: string;
  companyDate: string;
  companyCategory: string;
}

interface ValidationErrors {
  companyName?: string;
  companyCity?: string;
  companyCountry?: string;
  companyCategory?: string;
  companyDate?: string;
  file?: string;
}

const CompanyForm: React.FC = () => {
  const [formData, setFormData] = useState<CompanyFormData>({
    companyName: '',
    companyCity: '',
    companyCountry: '',
    companyDate: '',
    companyCategory: ''
  });

  const [files, setFiles] = useState<FileList | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const navigate = useNavigate();

  useEffect(() => {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, companyDate: formattedDate }));
  }, []);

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
    const newErrors: ValidationErrors = {};

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    } else if (formData.companyName.trim().length < 2) {
      newErrors.companyName = 'Company name must be at least 2 characters';
    }

    if (!formData.companyCity.trim()) {
      newErrors.companyCity = 'City is required';
    }

    if (!formData.companyCountry.trim()) {
      newErrors.companyCountry = 'Country is required';
    }

    if (!formData.companyCategory.trim()) {
      newErrors.companyCategory = 'Category is required';
    }

    if (!formData.companyDate) {
      newErrors.companyDate = 'Registration date is required';
    }

    if (files && files[0]) {
      const file = files[0];
      const maxSize = 10 * 1024 * 1024; // 10MB
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];

      if (file.size > maxSize) {
        newErrors.file = 'File size must be less than 10MB';
      }

      if (!allowedTypes.includes(file.type)) {
        newErrors.file = 'Only JPG, PNG, and GIF files are allowed';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof CompanyFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(e.target.files);
      if (errors.file) {
        setErrors(prev => ({ ...prev, file: undefined }));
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

    try {
      const companyData = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        companyData.append(key, value);
      });

      if (files?.[0]) {
        companyData.append('file', files[0]);
      }

      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`, {
        method: 'POST',
        body: companyData,
        credentials: 'include',
      });

      if (response.ok) {
        setModalOpen(true);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to register company');
      }
    } catch (error) {
      console.error('Error submitting company:', error);
      alert(error instanceof Error ? error.message : 'An error occurred while registering the company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    navigate('/companyshow');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-4 pb-8 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in-50 duration-500">
      
        {/* Main Form Card */}
        <Card className="shadow-md hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-semibold">
              Company Registration
            </CardTitle>
            <CardDescription>
              Create a new company profile in your portfolio
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6 p-6">
              {/* Company Name */}
              <div className="space-y-4">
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
              </div>

              {/* Logo Upload Section */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-gray-400" />
                  Company Logo
                </label>
                <div
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                    dragActive
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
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
                    <div className="space-y-4 animate-in fade-in-50 duration-300">
                      <div className="relative inline-block">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="w-24 h-24 object-cover rounded-xl mx-auto border-2 border-gray-200 shadow-sm"
                        />
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center shadow-md">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">
                        Logo uploaded successfully!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-base font-medium text-gray-700 dark:text-gray-300">
                          Drop your logo here or click to browse
                        </p>
                        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                          Supports: JPG, PNG, GIF (Max 10MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {errors.file && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {errors.file}
                  </p>
                )}
              </div>

              {/* Location Fields */}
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

              {/* Details Fields */}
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

      <SuccessModal open={modalOpen} handleClose={handleCloseModal} />
    </div>
  );
};

export default CompanyForm;
