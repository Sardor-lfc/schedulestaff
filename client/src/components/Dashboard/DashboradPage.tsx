import React, { useContext, useEffect, useMemo, useState } from 'react';
import GlobalContext from '../Shifts/context/GlobalContext'; // Adjust the path based on your folder structure
import dayjs from 'dayjs';

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
}

interface Employee {
  _id: string;
  name: string;
  position: string;
  company: string;
  gender: string;
  email: string;
  picture: string;
}

const DashboardPage = () => {
  const [company, setCompany] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const { savedEvents } = useContext(GlobalContext);
  
  const getAllCompany = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setCompany(data);
        setCompanyCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  useEffect(() => {
    getAllCompany();
  }, []);

  const getAllEmployees = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
      if (!response.ok) throw new Error('Network response was not ok');
      const data: Employee[] = await response.json();
      setEmployees(data);
      setEmployeeCount(data.length);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  useEffect(() => {
    getAllEmployees();
  }, []);

  const totalEmployees = useMemo(() => employeeCount, [employeeCount]);
  const totalCompanies = useMemo(() => companyCount, [companyCount]);

  const recentShifts = useMemo(() => {
    if (!savedEvents || !Array.isArray(savedEvents)) return [];
    
    return [...savedEvents]
      .sort((a: any, b: any) => {
        const dateA = dayjs(a.date);
        const dateB = dayjs(b.date);
        return dateB.valueOf() - dateA.valueOf();
      })
      .slice(0, 5);
  }, [savedEvents]);

  const shiftsToday = useMemo(() => {
    if (!savedEvents || !Array.isArray(savedEvents)) return 0;
    const today = dayjs().format('YYYY-MM-DD');
    
    return savedEvents.filter((event: any) => {
      const eventDate = dayjs(event.date).format('YYYY-MM-DD');
      return eventDate === today;
    }).length;
  }, [savedEvents]);

  const formatDate = (date: string) => {
    if (!date) return 'No date';
    try {
      const formattedDate = dayjs(date).format('MMM DD, YYYY');
      return formattedDate !== 'Invalid Date' ? formattedDate : 'Invalid Date';
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="p-4 rounded-lg shadow-md">
          <h3 className="text-lg md:text-xl font-bold">Total Employees</h3>
          <p className="text-xl md:text-2xl mt-2 font-semibold">{totalEmployees}</p>
        </div>

        <div className="p-4 rounded-lg shadow-md">
          <h3 className="text-lg md:text-xl font-bold">Total Companies</h3>
          <p className="text-xl md:text-2xl mt-2 font-semibold">{totalCompanies}</p>
        </div>

        <div className="p-4 rounded-lg shadow-md sm:col-span-2 lg:col-span-1">
          <h3 className="text-lg md:text-xl font-bold">Shifts Today</h3>
          <p className="text-xl md:text-2xl mt-2 font-semibold">{shiftsToday}</p>
        </div>
      </div>

      <div className="mt-6 md:mt-8">
        <h2 className="text-lg font-semibold mb-3">Recent Shifts</h2>
        <div className="p-4 md:p-6 rounded-lg shadow-md overflow-x-auto">
          <table className="w-full min-w-full">
            <thead>
              <tr className="text-left border-b-2 border-gray-200">
                <th className="pb-3 pr-2">Employee</th>
                <th className="pb-3 pr-2">Company</th>
                <th className="pb-3 pr-2">Start Time</th>
                <th className="pb-3 pr-2">End Time</th>
                <th className="pb-3">Work Date</th>
              </tr>
            </thead>
            <tbody>
              {recentShifts.length > 0 ? (
                recentShifts.map((event: any) => (
                  <tr key={event.id} className="border-t hover:bg-gray-50">
                    <td className="py-3 pr-2 whitespace-nowrap">{event.title}</td>
                    <td className="py-3 pr-2 whitespace-nowrap">{event.company}</td>
                    <td className="py-3 pr-2 whitespace-nowrap">{event.time}</td>
                    <td className="py-3 pr-2 whitespace-nowrap">{event.timeEnd}</td>
                    <td className="py-3">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs md:text-sm whitespace-nowrap">
                        {formatDate(event.date)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center text-gray-500 py-4">
                    No recent shifts available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default DashboardPage;
