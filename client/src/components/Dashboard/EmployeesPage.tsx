import React, { useEffect, useState, useContext } from 'react';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import GlobalContext from '../Shifts/context/GlobalContext';

export interface Employee {
  _id: string;
  name: string;
  company: string;
  email: string;
  hoursWorked: number;
}

const EmployeesPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const { employeeHours } = useContext(GlobalContext);

  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data: Employee[] = await response.json();
        setEmployees(data);
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <PersonIcon className="mr-2 text-blue-500" />
              Employees List
            </h2>
            <p className="text-gray-600 mt-1">
              {employees.length} {employees.length === 1 ? 'Employee' : 'Employees'} registered
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
                <th className="px-6 py-3 text-left text-xs font-medium style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }} uppercase tracking-wider">
                  <div className="flex items-center">
                    <PersonIcon className="mr-2" fontSize="small" />
                    Employee
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">
                  <div className="flex items-center">
                    <BusinessIcon className="mr-2" fontSize="small" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">
                  <div className="flex items-center">
                    <EmailIcon className="mr-2" fontSize="small" />
                    Email
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium   uppercase tracking-wider">
                  <div className="flex items-center">
                    <AccessTimeIcon className="mr-2" fontSize="small" />
                    Hours Worked
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="  divide-y divide-gray-200">
              {employees.map((employee) => (
                <tr key={employee._id} className="  transition-colors">
                  <td className="px-6 py-4 font-medium  ">{employee.name}</td>
                  <td className="px-6 py-4  ">{employee.company}</td>
                  <td className="px-6 py-4  ">{employee.email}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      {employeeHours[employee.name as keyof typeof employeeHours] || 0} hrs
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployeesPage;
