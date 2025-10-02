import React, { useEffect, useState, useContext } from 'react';
import { User, Mail, Building2, Clock, TrendingUp, Users } from 'lucide-react';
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
        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`);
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
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-b-purple-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  const totalEmployees = employees.length;
  const totalHours = Object.values(employeeHours || {}).reduce((acc, hours) => acc + (hours || 0), 0);
  const uniqueCompanies = Array.from(new Set(employees.map(emp => emp.company))).length;

  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: User,
      change: "+12%"
    },
    {
      title: "Total Hours",
      value: `${totalHours.toFixed(1)}h`,
      icon: Clock,
      change: "+8%"
    },
    {
      title: "Companies",
      value: uniqueCompanies,
      icon: Building2,
      change: "+5%"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>
            Employee Directory
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>
            {totalEmployees} {totalEmployees === 1 ? 'Employee' : 'Employees'} registered in the system
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <IconComponent className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-right">
                  <div className="flex items-center text-base font-semibold text-green-600 dark:text-green-400" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <TrendingUp className="w-4 h-4 mr-1" />
                    {stat.change}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>vs last month</p>
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>{stat.value}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-base font-medium" style={{ fontFamily: 'Inter, sans-serif' }}>{stat.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Employees Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>Employees List</h2>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <User className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              <span className="text-gray-700 dark:text-gray-300 font-semibold text-base" style={{ fontFamily: 'Inter, sans-serif' }}>{totalEmployees} Active</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <User className="mr-2 w-5 h-5" />
                    Employee
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Building2 className="mr-2 w-5 h-5" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Mail className="mr-2 w-5 h-5" />
                    Email
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide" style={{ fontFamily: 'Inter, sans-serif' }}>
                    <Clock className="mr-2 w-5 h-5" />
                    Hours Worked
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {employees.map((employee, index) => {
                const hours = (employeeHours && employeeHours[employee.name as keyof typeof employeeHours]) || 0;
                return (
                  <tr key={employee._id} className="transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 group">
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                            <User className="h-6 w-6" />
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                        </div>
                        <div>
                          <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200" style={{ fontFamily: 'Inter, sans-serif' }}>
                            {employee.name}
                          </span>
                          <div className="text-base text-gray-500 dark:text-gray-400" style={{ fontFamily: 'Inter, sans-serif' }}>Employee #{index + 1}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <Building2 className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300 font-medium text-base" style={{ fontFamily: 'Inter, sans-serif' }}>{employee.company}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <Mail className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        <span className="text-gray-700 dark:text-gray-300 font-medium text-base" style={{ fontFamily: 'Inter, sans-serif' }}>{employee.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1.5 rounded-full text-base font-semibold ${
                          hours > 40
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                            : hours > 20
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                            : 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400'
                        }`} style={{ fontFamily: 'Inter, sans-serif' }}>
                          <Clock className="w-4 h-4 mr-1 inline" />
                          {hours.toFixed(1)} hrs
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {employees.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>No Employees Found</h3>
            <p className="text-base text-gray-600 dark:text-gray-400 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>
              Start building your team by adding your first employee.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeesPage;
