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
  const getAllCompany = () => {
    fetch('http://localhost:4000/companyshow')
      .then((response) => response.json())
      .then((data: Company[]) => {
        if (Array.isArray(data)) {
          setCompany(data);
          setCompanyCount(data.length);
        } else {
          console.warn('Unexpected response format:', data);
        }
      })
      .catch((error) => {
        console.error('Error fetching companies:', error);
      });
  };

    useEffect(() => {
    getAllCompany();
    }, []);
  
  //
    const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
   const getAllEmployees = async () => {
    
    let url = 'http://localhost:4000/employees';
    const params = new URLSearchParams();
 

    if (params.toString()) url += `?${params.toString()}`;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const data: Employee[] = await response.json();
      setEmployees(data);
      setEmployeeCount(data.length);
       
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
     
    }
  };
    useEffect(() => {
    getAllEmployees();
  }, []);

  const { savedEvents } = useContext(GlobalContext); // Get saved events from GlobalContext
   
   // Total Employees: Directly use employee count from the fetched data
  const totalEmployees = useMemo(() => employeeCount, [employeeCount]);

  // Total Companies: Directly use company count from the fetched data
  const totalCompanies = useMemo(() => companyCount, [companyCount]);

  // Count shifts for today
  const shiftsToday = useMemo(() => {
    const today = dayjs().format('YYYY-MM-DD');
    return savedEvents.filter((event: { date: string; }) => event.date === today).length;
  }, [savedEvents]);

  // Get recent shifts (limit to the 5 most recent)
  const recentShifts = useMemo(() => {
    return savedEvents.slice(-5).reverse();
  }, [savedEvents]);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-700">Total Employees</h3>
          <p className="text-2xl mt-2 font-semibold text-blue-500">{totalEmployees}</p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-700">Total Companies</h3>
          <p className="text-2xl mt-2 font-semibold text-blue-500">{totalCompanies}</p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-700">Shifts Today</h3>
          <p className="text-2xl mt-2 font-semibold text-blue-500">{shiftsToday}</p>
        </div>
      </div>

      {/* Recent Shifts */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-700">Recent Shifts</h2>
        <div className="bg-white p-6 rounded-lg shadow-md mt-4">
          <table className="w-full">
            <thead>
              <tr>
                <th className="text-left">Employee</th>
                <th className="text-left">Company</th>
                <th className="text-left">Start Time</th>
                <th className="text-left">End Time</th>
                <th className="text-left">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentShifts.length > 0 ? (
                recentShifts.map((event: { id: React.Key | null | undefined; title: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; company: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; time: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; timeEnd: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; date: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; }) => (
                  <tr key={event.id} className="border-t">
                    <td>{event.title}</td>
                    <td>{event.company}</td>
                    <td>{event.time}</td>
                    <td>{event.timeEnd}</td>
                    <td>{event.date}</td> {/* Display event date */}
                  </tr>
                ))
              ) : (
                <tr>
                  <td   className="text-center text-gray-500">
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
function setLoading(arg0: boolean) {
  throw new Error('Function not implemented.');
}

