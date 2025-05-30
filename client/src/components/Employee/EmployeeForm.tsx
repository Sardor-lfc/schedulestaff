import React, { useEffect, useState } from 'react';
import { Modal } from '@mui/material';
import { Employee } from '../../types/employee';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EditIcon from '@mui/icons-material/Edit';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import BusinessIcon from '@mui/icons-material/Business';
import BadgeIcon from '@mui/icons-material/Badge';
import EmailIcon from '@mui/icons-material/Email';
import WcIcon from '@mui/icons-material/Wc';

interface EmployeeFormProps {
  open: boolean;
  onClose: () => void;
  employee: Employee | null;
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ open, onClose, employee, setEmployees }) => {
  const [formData, setFormData] = useState<Employee>({
    _id: '',
    name: '',
    position: '',
    company: '',
    gender: '',
    email: '',
    picture: '',
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (employee) {
      setFormData(employee);
    } else {
      setFormData({ _id: '', name: '', position: '', company: '', gender: '', email: '', picture: '' });
    }
  }, [employee]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
        const data = await response.json();
        if (Array.isArray(data)) {
          const companyNames = data.map(company => company.companyName);
          setAvailableCompanies(companyNames);
        }
      } catch (error) {
        console.error('Error fetching companies:', error);
      }
    };

    fetchCompanies();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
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
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      // Add all form fields
      Object.keys(formData).forEach((key) => {
        if (key !== '_id' && formData[key as keyof Employee]) { // Skip _id and empty values
          formDataToSend.append(key, formData[key as keyof Employee] as string);
        }
      });

      // Add file if selected
      if (selectedFile) {
        formDataToSend.append('file', selectedFile);
      }

      const url = employee 
        ? `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees/${employee._id}`
        : `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`;

      const response = await fetch(url, {
        method: employee ? 'PUT' : 'POST',
        body: formDataToSend, // Don't set Content-Type header - browser will set it with boundary
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const newEmployee: Employee = await response.json();
      
      setEmployees((prev) => {
        if (employee) {
          return prev.map((emp) => (emp._id === newEmployee._id ? newEmployee : emp));
        }
        return [...prev, newEmployee];
      });

      onClose();
    } catch (error) {
      console.error('Error saving employee:', error);
      // Add user feedback here
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal 
      open={open} 
      onClose={onClose}
      className="flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Background blur effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-3xl"></div>
        
        {/* Main form container */}
        <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="p-3 bg-white/20 rounded-xl">
                {employee ? (
                  <EditIcon className="w-8 h-8 text-white" />
                ) : (
                  <PersonAddIcon className="w-8 h-8 text-white" />
                )}
              </div>
              <h2 className="text-3xl font-bold text-white">
                {employee ? 'Edit Employee' : 'Add New Employee'}
              </h2>
            </div>
            <p className="text-blue-100">
              {employee ? 'Update employee information' : 'Create a new team member profile'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Name Field */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <BadgeIcon className="w-4 h-4" />
                <span>Full Name</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter employee's full name"
                  required
                  className="w-full px-4 py-4 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium placeholder-slate-400 hover:bg-white"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <EmailIcon className="w-4 h-4" />
                <span>Email Address</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="employee@company.com"
                  required
                  className="w-full px-4 py-4 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium placeholder-slate-400 hover:bg-white"
                />
              </div>
            </div>

            {/* Position and Company Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                  <BadgeIcon className="w-4 h-4" />
                  <span>Position</span>
                </label>
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="Job title or role"
                  required
                  className="w-full px-4 py-4 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium placeholder-slate-400 hover:bg-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                  <BusinessIcon className="w-4 h-4" />
                  <span>Company</span>
                </label>
                <div className="relative">
                  <select
                    name="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-4 py-4 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium appearance-none hover:bg-white"
                  >
                    <option value="">Select Company</option>
                    {availableCompanies.map((company) => (
                      <option key={company} value={company}>
                        {company}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Gender Field */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <WcIcon className="w-4 h-4" />
                <span>Gender</span>
              </label>
              <div className="relative">
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  required
                  className="w-full px-4 py-4 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-slate-700 font-medium appearance-none hover:bg-white"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Enhanced File Upload */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <CloudUploadIcon className="w-4 h-4" />
                <span>Profile Picture</span>
              </label>
              <div 
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                  dragActive 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-slate-300 bg-white/50 hover:bg-white hover:border-slate-400'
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
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <CloudUploadIcon className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="text-slate-700 font-medium">
                      {selectedFile ? selectedFile.name : 'Drop your image here or click to browse'}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Supports: JPG, PNG, GIF (Max 5MB)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 pt-6 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-8 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{employee ? 'Updating...' : 'Creating...'}</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    {employee ? <EditIcon className="w-5 h-5" /> : <PersonAddIcon className="w-5 h-5" />}
                    <span>{employee ? 'Update Employee' : 'Create Employee'}</span>
                  </div>
                )}
              </button>
            </div>
          </form>

          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
        </div>
      </div>
    </Modal>
  );
};

export default EmployeeForm;
