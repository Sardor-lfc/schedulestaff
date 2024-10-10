import React, { useEffect, useState } from 'react';
import { Modal, Button, TextField } from '@mui/material';
import { Employee } from './Employees'; // Importing the Employee interface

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

  useEffect(() => {
    if (employee) {
      setFormData(employee);
    } else {
      setFormData({ _id: '', name: '', position: '', company: '', gender: '', email: '', picture: '' });
    }
  }, [employee]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = employee
        ? await fetch(`http://localhost:4000/employees/${employee._id}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
          })
        : await fetch('http://localhost:4000/employees', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
          });

      if (!response.ok) throw new Error('Network response was not ok');

      const newEmployee: Employee = await response.json();
      setEmployees((prev) => {
        if (employee) {
          return prev.map((emp) => (emp._id === newEmployee._id ? newEmployee : emp));
        }
        return [...prev, newEmployee];
      });

      onClose(); // Close the modal after successful submission
    } catch (error) {
      console.error('Error saving employee:', error);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-lg font-semibold">{employee ? 'Edit Employee' : 'Add Employee'}</h2>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="Position"
            name="position"
            value={formData.position}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="Company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="Gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="Picture URL"
            name="picture"
            value={formData.picture}
            onChange={handleChange}
            fullWidth
            margin="normal"
          />
          <div className="flex justify-end mt-4">
            <Button onClick={onClose} color="secondary">
              Cancel
            </Button>
            <Button type="submit" color="primary">
              {employee ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default EmployeeForm;
