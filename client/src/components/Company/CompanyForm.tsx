import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BusinessIcon from '@mui/icons-material/Business';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import PublicIcon from '@mui/icons-material/Public';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CategoryIcon from '@mui/icons-material/Category';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import AddBusinessIcon from '@mui/icons-material/AddBusiness';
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

      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`, {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 transition-all duration-500" 
         style={{ backgroundColor: 'var(--bg-color)' }}>
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-40 -left-20 w-60 h-60 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative p-6 lg:p-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4" 
              style={{ color: 'var(--text-color)' }}>
            New Company
          </h1>
          <p className="text-xl font-medium" style={{ color: 'var(--text-color)', opacity: 0.8 }}>
            Expand your business portfolio
          </p>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Main Form Container */}
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Background blur effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-3xl"></div>
            
            {/* Main form container */}
            <div className="relative backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden transition-all duration-300" 
                 style={{ 
                   backgroundColor: 'var(--bg-color)', 
                   borderColor: 'var(--border-color)',
                   borderWidth: '1px'
                 }}>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center">
                <div className="flex items-center justify-center space-x-4 mb-4">
                  <div className="p-3 bg-white/20 rounded-xl">
                    <AddBusinessIcon className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-white">Company Registration</h2>
                </div>
                <p className="text-blue-100">
                  Create a new company profile in your portfolio
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleOnSubmitCompany} className="p-8 space-y-6">
                {/* Company Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                    <BusinessIcon className="w-4 h-4" />
                    <span>Company Name</span>
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                    required
                    className="w-full px-4 py-4 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                    style={{ 
                      backgroundColor: 'var(--bg-color)', 
                      color: 'var(--text-color)',
                      borderColor: 'var(--border-color)',
                      borderWidth: '1px'
                    }}
                  />
                </div>

                {/* Logo Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                    <CloudUploadIcon className="w-4 h-4" />
                    <span>Company Logo</span>
                  </label>
                  <div 
                    className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                      dragActive 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'hover:shadow-md'
                    }`}
                    style={{ 
                      backgroundColor: dragActive ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg-color)',
                      borderColor: dragActive ? '#3b82f6' : 'var(--border-color)'
                    }}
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
                    <div className="space-y-4">
                      {previewUrl ? (
                        <div className="flex flex-col items-center space-y-4">
                          <img src={previewUrl} alt="Preview" className="w-24 h-24 object-contain rounded-xl" style={{ borderColor: 'var(--border-color)', borderWidth: '2px' }} />
                          <p className="font-medium" style={{ color: 'var(--text-color)' }}>Logo uploaded successfully!</p>
                        </div>
                      ) : (
                        <>
                          <div className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                            <CloudUploadIcon className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <p className="font-medium" style={{ color: 'var(--text-color)' }}>
                              Drop your logo here or click to browse
                            </p>
                            <p className="text-sm mt-1" style={{ color: 'var(--text-color)', opacity: 0.6 }}>
                              Supports: JPG, PNG, GIF (Max 10MB)
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* City and Country Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                      <LocationCityIcon className="w-4 h-4" />
                      <span>City</span>
                    </label>
                    <input
                      type="text"
                      value={companyCity}
                      onChange={(e) => setCompanyCity(e.target.value)}
                      placeholder="Enter city"
                      required
                      className="w-full px-4 py-4 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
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
                      <PublicIcon className="w-4 h-4" />
                      <span>Country</span>
                    </label>
                    <input
                      type="text"
                      value={companyCountry}
                      onChange={(e) => setCompanyCountry(e.target.value)}
                      placeholder="Enter country"
                      required
                      className="w-full px-4 py-4 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                      style={{ 
                        backgroundColor: 'var(--bg-color)', 
                        color: 'var(--text-color)',
                        borderColor: 'var(--border-color)',
                        borderWidth: '1px'
                      }}
                    />
                  </div>
                </div>

                {/* Category and Date Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center space-x-2" style={{ color: 'var(--text-color)' }}>
                      <CategoryIcon className="w-4 h-4" />
                      <span>Category</span>
                    </label>
                    <input
                      type="text"
                      value={companyCategory}
                      onChange={(e) => setCompanyCategory(e.target.value)}
                      placeholder="e.g., Technology, Healthcare, Finance"
                      required
                      className="w-full px-4 py-4 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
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
                      <CalendarTodayIcon className="w-4 h-4" />
                      <span>Registration Date</span>
                    </label>
                    <input
                      type="date"
                      value={companyDate}
                      onChange={(e) => setCompanyDate(e.target.value)}
                      required
                      className="w-full px-4 py-4 backdrop-blur-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 font-medium"
                      style={{ 
                        backgroundColor: 'var(--bg-color)', 
                        color: 'var(--text-color)',
                        borderColor: 'var(--border-color)',
                        borderWidth: '1px'
                      }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-center gap-4 pt-6" style={{ borderTopColor: 'var(--border-color)', borderTopWidth: '1px' }}>
                  <button
                    type="button"
                    onClick={() => navigate('/companyshow')}
                    className="flex items-center space-x-2 px-8 py-3 rounded-xl transition-colors duration-200 font-semibold"
                    style={{ color: 'var(--text-color)', backgroundColor: 'var(--bg-color)' }}
                  >
                    <CancelIcon className="w-5 h-5" />
                    <span>Cancel</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <SaveIcon className="w-5 h-5" />
                        <span>Create Company</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
            </div>
          </div>
        </div>
      </div>

      <SuccessModal open={modalOpen} handleClose={handleCloseModal} />
    </div>
  );
}

export default CompanyForm;
