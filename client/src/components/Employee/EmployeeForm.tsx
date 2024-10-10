import React, { useState, useEffect } from 'react';
import { Box, Modal, Typography, Button } from '@mui/material';
import { Add } from '@mui/icons-material';
import { IoCloseCircleOutline } from 'react-icons/io5';

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90%',
  maxWidth: '800px',
  bgcolor: 'background.paper',
  borderRadius: '0.5rem',
  boxShadow: 24,
  p: 4,
};

interface EmployeeFormProps {
  open: boolean; // Modal open state
  onClose: () => void; // Function to close the modal
  employee: {
    name?: string;
    position?: string;
    company?: string;
    gender?: string;
    email?: string;
    file?: File | null; // Include file if needed
  } | null; // Employee data
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ open, onClose, employee }) => {
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [company, setCompany] = useState('');
  const [gender, setGender] = useState('');
  const [email, setEmail] = useState('');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [files, setFiles] = useState<File | null>(null);

  useEffect(() => {
    if (employee) {
      setName(employee.name || '');
      setPosition(employee.position || '');
      setCompany(employee.company || '');
      setGender(employee.gender || '');
      setEmail(employee.email || '');
      setFiles(null); // Reset file when loading an employee
    } else {
      // Reset form when no employee is selected
      resetForm();
    }
  }, [employee, open]);

  const resetForm = () => {
    setName('');
    setPosition('');
    setCompany('');
    setGender('');
    setEmail('');
    setFiles(null);
  };

  const handleFileChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    if (ev.target.files) {
      setFiles(ev.target.files[0]);
    }
  };

  async function handleOnSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData();
    data.append('name', name);
    data.append('email', email);
    data.append('position', position);
    data.append('company', company);
    data.append('gender', gender);

    if (files) {
      data.append('file', files);
    }

    try {
      const response = await fetch('http://localhost:4000/employees', {
        method: 'POST',
        body: data,
        credentials: 'include',
      });

      if (response.status === 200) {
        setFeedbackMessage('Registered Successfully');
        setFeedbackSuccess(true);
        resetForm();
        onClose(); // Close modal after success
      } else {
        setFeedbackMessage('Registration Failed');
        setFeedbackSuccess(false);
      }
      setFeedbackOpen(true);
    } catch (error) {
      
      setFeedbackSuccess(false);
      setFeedbackOpen(true);
    }
  }

  return (
    <div>
      <Button
        onClick={onClose} // Use onClose here to close the modal
        variant="contained"
        color="primary"
        startIcon={<Add />}
      >
        <span>{employee ? 'Edit Employee' : 'Add Employee'}</span>
      </Button>

      {/* Main Employee Form Modal */}
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box sx={modalStyle}>
          <form className="space-y-6" onSubmit={handleOnSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="name"
                >
                  Full Name
                </label>
                <input
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="position"
                >
                  Position
                </label>
                <input
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="position"
                  type="text"
                  placeholder="e.g., Manager"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  autoComplete="off"
                  required
                />
              </div>

              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="company"
                >
                  Company Name
                </label>
                <input
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="company"
                  type="text"
                  placeholder="e.g., Royal Mail"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  autoComplete="organization"
                  required
                />
              </div>

              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="gender"
                >
                  Gender
                </label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div>
              <label
                className="block text-gray-700 text-sm font-semibold mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="email"
                type="email"
                placeholder="e.g., john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
              <p className="text-gray-600 text-xs italic mt-2">
                Please enter a valid email address.
              </p>
            </div>

            <div>
              <label
                className="block text-gray-700 text-sm font-semibold mb-2"
                htmlFor="file_input"
              >
                Upload File
              </label>
              <input
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="file_input"
                type="file"
                onChange={handleFileChange}
              />
              <p className="text-gray-600 text-xs italic mt-2">
                SVG, PNG, JPG, or GIF (MAX. 800x400px).
              </p>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="submit"
                variant="contained"
                color="primary"
                className="bg-blue-500 hover:bg-blue-600"
              >
                Save
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                onClick={onClose}
                className="border-red-600 text-red-600 hover:bg-red-100"
                startIcon={<IoCloseCircleOutline />}
              >
                Close
              </Button>
            </div>
          </form>
        </Box>
      </Modal>

      {/* Feedback Modal */}
      <Modal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        aria-labelledby="feedback-title"
        aria-describedby="feedback-description"
      >
        <Box sx={modalStyle}>
          <Typography
            id="feedback-title"
            variant="h6"
            className={`mb-4 font-bold ${feedbackSuccess ? 'text-green-500' : 'text-red-500'}`}
          >
            {feedbackSuccess ? 'Success' : 'Error'}
          </Typography>
          <Typography id="feedback-description">{feedbackMessage}</Typography>
          <div className="flex justify-end mt-6">
            <Button
              variant="outlined"
              onClick={() => setFeedbackOpen(false)}
              className="border-gray-600 text-gray-600 hover:bg-gray-100"
              startIcon={<IoCloseCircleOutline />}
            >
              Close
            </Button>
          </div>
        </Box>
      </Modal>
    </div>
  );
};

export default EmployeeForm;
