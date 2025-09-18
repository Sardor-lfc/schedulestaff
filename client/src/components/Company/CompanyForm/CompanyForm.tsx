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
  ImageIcon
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            New Company
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">
            Expand your business portfolio
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 mx-auto rounded-full"></div>
        </div>

        {/* Main Form */}
        <Card className="backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 shadow-2xl border-0">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/20 rounded-xl">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <CardTitle className="text-3xl text-white">Company Registration</CardTitle>
                <CardDescription className="text-blue-100">
                  Create a new company profile in your portfolio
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
                value={formData.companyName}
                onChange={handleInputChange('companyName')}
                placeholder="Enter company name"
                error={errors.companyName}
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
                      <p className="font-medium text-green-600 dark:text-green-400">
                        Logo uploaded successfully!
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
                {errors.file && (
                  <p className="text-sm text-destructive">{errors.file}</p>
                )}
              </div>

              {/* Location Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="City"
                  icon={<MapPin className="w-4 h-4" />}
                  value={formData.companyCity}
                  onChange={handleInputChange('companyCity')}
                  placeholder="Enter city"
                  error={errors.companyCity}
                  required
                />
                <Input
                  label="Country"
                  icon={<Globe className="w-4 h-4" />}
                  value={formData.companyCountry}
                  onChange={handleInputChange('companyCountry')}
                  placeholder="Enter country"
                  error={errors.companyCountry}
                  required
                />
              </div>

              {/* Category and Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Category"
                  icon={<Tag className="w-4 h-4" />}
                  value={formData.companyCategory}
                  onChange={handleInputChange('companyCategory')}
                  placeholder="e.g., Technology, Healthcare, Finance"
                  error={errors.companyCategory}
                  required
                />
                <Input
                  label="Registration Date"
                  icon={<Calendar className="w-4 h-4" />}
                  type="date"
                  value={formData.companyDate}
                  onChange={handleInputChange('companyDate')}
                  error={errors.companyDate}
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
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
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