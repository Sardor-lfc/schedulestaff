import React, { useEffect, useState, useContext } from 'react';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WorkIcon from '@mui/icons-material/Work';
import GroupIcon from '@mui/icons-material/Group';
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
      icon: PersonIcon,
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-50 to-blue-100",
      change: "+12%"
    },
    {
      title: "Total Hours",
      value: `${totalHours.toFixed(1)}h`,
      icon: AccessTimeIcon,
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-100",
      change: "+8%"
    },
    {
      title: "Companies",
      value: uniqueCompanies,
      icon: BusinessIcon,
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-50 to-purple-100",
      change: "+5%"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50">
        <div className="text-center">
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Employee Directory
          </h1>
          <p className="text-slate-600 text-lg">
            {totalEmployees} {totalEmployees === 1 ? 'Employee' : 'Employees'} registered in the system
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="group bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-emerald-600 flex items-center">
                  <TrendingUpIcon className="h-4 w-4 mr-1" />
                  {stat.change}
                </p>
                <p className="text-xs text-slate-500">vs last month</p>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
              <p className="text-slate-600 font-medium">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Employees Table */}
      <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden">
        <div className="p-6 border-b border-white/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <GroupIcon className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Employees List</h2>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-100 rounded-lg border border-blue-200">
              <PersonIcon className="w-4 h-4 text-blue-600" />
              <span className="text-blue-700 font-semibold text-sm">{totalEmployees} Active</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <PersonIcon className="mr-2 text-blue-600" />
                    Employee
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <BusinessIcon className="mr-2 text-purple-600" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <EmailIcon className="mr-2 text-emerald-600" />
                    Email
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-slate-600 uppercase tracking-wider">
                    <AccessTimeIcon className="mr-2 text-orange-600" />
                    Hours Worked
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((employee, index) => {
                const hours = (employeeHours && employeeHours[employee.name as keyof typeof employeeHours]) || 0;
                return (
                  <tr key={employee._id} className="transition-all duration-200 hover:bg-blue-50/50 group">
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg group-hover:shadow-xl transition-all duration-200">
                            <PersonIcon className="h-6 w-6 text-white" />
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"></div>
                        </div>
                        <div>
                          <span className="text-lg font-bold text-slate-800 group-hover:text-blue-700 transition-colors duration-200">
                            {employee.name}
                          </span>
                          <div className="text-sm text-slate-500">Employee #{index + 1}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <BusinessIcon className="w-4 h-4 text-purple-600" />
                        <span className="text-slate-700 font-medium">{employee.company}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <EmailIcon className="w-4 h-4 text-emerald-600" />
                        <span className="text-slate-700 font-medium">{employee.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1.5 rounded-full text-sm font-semibold border ${
                          hours > 40 
                            ? 'bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border-emerald-200'
                            : hours > 20
                            ? 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 border-blue-200'
                            : 'bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 border-orange-200'
                        }`}>
                          <AccessTimeIcon className="w-3 h-3 mr-1 inline" />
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
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full flex items-center justify-center">
              <PersonIcon className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">No Employees Found</h3>
            <p className="text-slate-600 mb-6">
              Start building your team by adding your first employee.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeesPage;
