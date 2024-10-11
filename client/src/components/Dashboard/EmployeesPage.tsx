import React, { useEffect, useState } from 'react';

// Define the Employee interface
export interface Employee {
  _id: string;
  name: string;
  company: string;
  email: string;
  hoursWorked: number; // Assuming you have hours worked data
}

const EmployeesPage = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const response = await fetch('http://localhost:4000/employees'); // Adjust the URL if needed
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

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-lg font-semibold text-gray-700">Employees List</h2>
      {loading ? (
        <div className="flex justify-center">
          <p>Loading...</p>
        </div>
      ) : (
        <table className="w-full mt-4">
          <thead>
            <tr>
              <th className="text-left">Employee</th>
              <th className="text-left">Company</th>
              <th className="text-left">Email</th>
              <th className="text-left">Hours Worked</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee._id} className="border-t">
                <td>{employee.name}</td>
                <td>{employee.company}</td>
                <td>{employee.email}</td>
                <td>{employee.hoursWorked}</td> {/* Use appropriate property for hours worked */}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default EmployeesPage;
