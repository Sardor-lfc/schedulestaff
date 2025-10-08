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
import SuccessModal from './modals/SuccessModal';

function CompanyForm() {
  const [companyName, setCompanyName] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [companyCountry, setCompanyCountry] = useState('');
  const [companyDate, setCompanyDate] = useState('');
  const [companyCategory, setCompanyCategory] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    setCompanyDate(formattedDate);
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

  const handleFileChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    if (ev.target.files) {
      setFiles(ev.target.files);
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

  const handleOnSubmitCompany = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const companyData = new FormData();
      companyData.append('companyName', companyName);
      if (files?.[0]) {
        companyData.append('file', files[0]);
      }
      companyData.append('companyCity', companyCity);
      companyData.append('companyCountry', companyCountry);
      companyData.append('companyDate', companyDate);
      companyData.append('companyCategory', companyCategory);

      const response = await fetch('/companyshow', {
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
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 p-6 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in-50 duration-500">
        {/* Header Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 shadow-md flex items-center justify-center">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
                New Company
              </h1>
              <p className="text-base text-slate-500 dark:text-gray-400">
                Expand your business portfolio
              </p>
            </div>
          </div>
        </div>

        {/* Main Form Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-md hover:shadow-lg transition-shadow duration-300">
          <div className="p-6 border-b border-slate-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
              Company Registration
            </h2>
            <p className="text-base text-slate-500 dark:text-gray-400 mt-1">
              Create a new company profile in your portfolio
            </p>
          </div>

          <form onSubmit={handleOnSubmitCompany}>
            <div className="p-6 space-y-6">
              {/* Company Name */}
              <div className="space-y-2">
                <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Enter company name"
                  required
                  className="w-full px-4 py-3 text-base border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500"
                />
              </div>

              {/* Logo Upload Section */}
              <div className="space-y-2">
                <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                  Company Logo
                </label>
                <div
                  className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                    dragActive
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]'
                      : 'border-slate-200 dark:border-gray-600 hover:border-slate-300 dark:hover:border-gray-500 hover:bg-slate-50 dark:hover:bg-gray-700/50'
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
                          className="w-24 h-24 object-cover rounded-2xl mx-auto border-2 border-slate-200 shadow-sm"
                        />
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center shadow-md">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <p className="text-base font-medium text-green-600">
                        Logo uploaded successfully!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto bg-slate-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-slate-400 dark:text-gray-500" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-slate-700 dark:text-gray-300">
                          Drop your logo here or click to browse
                        </p>
                        <p className="text-base text-slate-400 dark:text-gray-500 mt-1">
                          Supports: JPG, PNG, GIF (Max 10MB)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Location Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      City
                    </label>
                    <input
                      type="text"
                      value={companyCity}
                      onChange={(e) => setCompanyCity(e.target.value)}
                      placeholder="Enter city"
                      required
                      className="w-full px-4 py-3 text-base border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <Globe className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      Country
                    </label>
                    <input
                      type="text"
                      value={companyCountry}
                      onChange={(e) => setCompanyCountry(e.target.value)}
                      placeholder="Enter country"
                      required
                      className="w-full px-4 py-3 text-base border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500"
                    />
                  </div>
                </div>
              </div>

              {/* Details Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Company Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <Tag className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      Category
                    </label>
                    <input
                      type="text"
                      value={companyCategory}
                      onChange={(e) => setCompanyCategory(e.target.value)}
                      placeholder="e.g., Technology, Healthcare"
                      required
                      className="w-full px-4 py-3 text-base border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      Registration Date
                    </label>
                    <input
                      type="date"
                      value={companyDate}
                      onChange={(e) => setCompanyDate(e.target.value)}
                      required
                      className="w-full px-4 py-3 text-base border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all duration-200 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900/50 rounded-b-2xl">
              <button
                type="button"
                onClick={() => navigate('/companyshow')}
                className="flex items-center gap-2 px-8 py-3 text-base font-medium text-slate-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-600 rounded-xl hover:bg-slate-50 dark:hover:bg-gray-600 hover:border-slate-400 dark:hover:border-gray-500 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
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
              </button>
            </div>
          </form>
        </div>
      </div>

      <SuccessModal open={modalOpen} handleClose={handleCloseModal} />
    </div>
  );
}

export default CompanyForm;
