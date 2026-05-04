import React, { useEffect, useState } from 'react';
import { Employee } from '../../types/employee';
import { Plus, Edit3, X } from 'lucide-react';
import { Button } from '../ui/button';
import { BasicInfoSection } from './components/form/BasicInfoSection';
import { ContactInfoSection } from './components/form/ContactInfoSection';
import { EmploymentDetailsSection } from './components/form/EmploymentDetailsSection';
import { FileUploadSection } from './components/form/FileUploadSection';
import { EmployeeService } from './services';
import { DEFAULT_EMPLOYEE_FORM_DATA } from './constants';
import { EmployeeFormProps } from './types';

const EmployeeForm: React.FC<EmployeeFormProps> = ({
  open,
  onClose,
  employee,
  setEmployees
}) => {
  const [formData, setFormData] = useState<Employee>(DEFAULT_EMPLOYEE_FORM_DATA as any);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [availableCompanies, setAvailableCompanies] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (employee) {
      setFormData(employee);
    } else {
      setFormData(DEFAULT_EMPLOYEE_FORM_DATA as any);
    }
  }, [employee]);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const companyNames = await EmployeeService.fetchCompanies();
        setAvailableCompanies(companyNames);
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
      const newEmployee = employee
        ? await EmployeeService.updateEmployee(employee._id, formData, selectedFile)
        : await EmployeeService.createEmployee(formData, selectedFile);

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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-start justify-between gap-3 p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                {employee ? 'Edit Team Member' : 'Add Team Member'}
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
                {employee ? 'Update member information' : 'Add a new team member'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6">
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
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes or comments"
                rows={3}
                className="w-full px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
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
    </div>
  );
};

export default EmployeeForm;
