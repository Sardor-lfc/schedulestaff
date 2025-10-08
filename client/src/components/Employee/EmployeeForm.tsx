import React, { useEffect, useState } from 'react';
import { Modal } from '@mui/material';
import { Employee } from '../../types/employee';
import { Plus, Edit3, X } from 'lucide-react';
import { Button } from '../ui/button';
import { BasicInfoSection } from './components/form/BasicInfoSection';
import { ContactInfoSection } from './components/form/ContactInfoSection';
import { EmploymentDetailsSection } from './components/form/EmploymentDetailsSection';
import { FileUploadSection } from './components/form/FileUploadSection';

interface EmployeeFormProps {
  open: boolean;
  onClose: () => void;
  employee: Employee | null;
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({
  open,
  onClose,
  employee,
  setEmployees
}) => {
  const [formData, setFormData] = useState<Employee>({
    _id: '',
    name: '',
    position: '',
    company: '',
    gender: '',
    email: '',
    picture: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    employeeId: '',
    department: '',
    hireDate: undefined,
    employmentStatus: 'Active',
    workType: 'Full-time',
    salary: undefined,
    hourlyRate: undefined,
    skills: [],
    certifications: [],
    emergencyContacts: [],
    performanceReviews: [],
    currentRating: undefined,
    availabilityPreferences: [],
    isAvailable: true,
    documents: [],
    notes: ''
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (employee) {
      setFormData(employee);
    } else {
      setFormData({
        _id: '',
        name: '',
        position: '',
        company: '',
        gender: '',
        email: '',
        picture: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
        employeeId: '',
        department: '',
        hireDate: undefined,
        employmentStatus: 'Active',
        workType: 'Full-time',
        salary: undefined,
        hourlyRate: undefined,
        skills: [],
        certifications: [],
        emergencyContacts: [],
        performanceReviews: [],
        currentRating: undefined,
        availabilityPreferences: [],
        isAvailable: true,
        documents: [],
        notes: ''
      });
    }
  }, [employee]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/companyshow`, {
          credentials: 'include' // Include authentication cookies
        });
        const data = await response.json();
        console.log('Companies fetched from database:', data);
        if (Array.isArray(data)) {
          const companyNames = data.map(company => company.companyName);
          console.log('Company names for dropdown:', companyNames);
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

  const handleSelectChange = (field: keyof Employee, value: any) => {
    setFormData({ ...formData, [field]: value });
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

      // Send all fields including empty strings
      Object.keys(formData).forEach((key) => {
        const value = formData[key as keyof Employee];
        if (key !== '_id' && value !== undefined && value !== null) {
          // Convert dates to ISO string, numbers to string, keep everything else
          if (value instanceof Date) {
            formDataToSend.append(key, value.toISOString());
          } else if (typeof value === 'number') {
            formDataToSend.append(key, value.toString());
          } else if (typeof value === 'string' || typeof value === 'boolean') {
            formDataToSend.append(key, value.toString());
          } else if (!Array.isArray(value) && typeof value === 'object') {
            // Skip complex objects like skills, certifications, etc. (handled separately)
          } else {
            formDataToSend.append(key, String(value));
          }
        }
      });

      if (selectedFile) {
        formDataToSend.append('file', selectedFile);
      }

      // Debug: Log what's being sent
      console.log('Form data being sent:');
      formDataToSend.forEach((value, key) => {
        console.log(`${key}: ${value}`);
      });

      const url = employee
        ? `${process.env.REACT_APP_SERVER_URL}/employees/${employee._id}`
        : `${process.env.REACT_APP_SERVER_URL}/employees`;

      const response = await fetch(url, {
        method: employee ? 'PUT' : 'POST',
        body: formDataToSend,
        credentials: 'include', // Include authentication cookies
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const newEmployee: Employee = await response.json();
      console.log('Employee saved successfully:', newEmployee);

      setEmployees((prev) => {
        if (employee) {
          return prev.map((emp) => (emp._id === newEmployee._id ? newEmployee : emp));
        }
        return [...prev, newEmployee];
      });

      onClose();
    } catch (error) {
      console.error('Error saving employee:', error);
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
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {employee ? 'Edit Team Member' : 'Add Team Member'}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {employee ? 'Update member information' : 'Add a new team member'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <BasicInfoSection
              formData={formData}
              onFieldChange={handleChange}
              onSelectChange={handleSelectChange}
              availableCompanies={availableCompanies}
            />

            <ContactInfoSection
              formData={formData}
              onFieldChange={handleChange}
            />

            <EmploymentDetailsSection
              formData={formData}
              onFieldChange={handleChange}
              onSelectChange={handleSelectChange}
            />

            <FileUploadSection
              selectedFile={selectedFile}
              dragActive={dragActive}
              onFileChange={handleFileChange}
              onDrag={handleDrag}
              onDrop={handleDrop}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes or comments"
                rows={3}
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-gray-900 placeholder-gray-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-gray-900 hover:bg-gray-800"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>{employee ? 'Updating...' : 'Adding...'}</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    {employee ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{employee ? 'Update Member' : 'Add Member'}</span>
                  </div>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
};

export default EmployeeForm;