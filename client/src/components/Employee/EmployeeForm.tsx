import React, { useEffect, useState } from 'react';
import { Modal } from '@mui/material';
import { Employee } from '../../types/employee';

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-[#1C1C1E] text-white p-8 rounded-xl shadow-2xl w-full max-w-md transform transition-all">
          <h2 className="text-2xl font-bold mb-6 text-center bg-clip-text text-transparent bg-gradient-to-r from-[#A3A5AE] to-[#D3D3D3]">
            {employee ? 'Edit Employee' : 'Add Employee'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-4">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Name"
                required
                className="w-full bg-[#2C2C2E] text-white rounded-lg p-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] transition-all"
              />

              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleChange}
                placeholder="Position"
                required
                className="w-full bg-[#2C2C2E] text-white rounded-lg p-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] transition-all"
              />

              <select
                name="company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full bg-[#2C2C2E] text-white rounded-lg px-4 py-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5]"
              >
                <option value="">Select Company</option>
                {availableCompanies.map((company) => (
                  <option key={company} value={company}>
                    {company}
                  </option>
                ))}
              </select>

              <select
                name="gender"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                required
                className="w-full bg-[#2C2C2E] text-white rounded-lg p-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] transition-all"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email"
                required
                className="w-full bg-[#2C2C2E] text-white rounded-lg p-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] transition-all"
              />

              <input
                type="file"
                onChange={handleFileChange}
                accept="image/*"
                className="w-full bg-[#2C2C2E] text-white rounded-lg p-3 border border-[#3A3A3C] focus:ring-2 focus:ring-[#147CE5] focus:border-[#147CE5] transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#147CE5] file:text-white hover:file:bg-[#0B69D2]"
              />
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 rounded-lg bg-[#3A3A3C] hover:bg-[#2C2C2E] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-lg bg-[#147CE5] hover:bg-[#0B69D2] transition-colors"
              >
                {employee ? 'Update' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
};

export default EmployeeForm;
