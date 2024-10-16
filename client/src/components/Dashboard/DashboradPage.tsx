import React, { useContext, useMemo } from 'react';
import GlobalContext from '../Shifts/context/GlobalContext'; // Adjust the path based on your folder structure
import dayjs from 'dayjs';

const DashboardPage = () => {
  const { savedEvents } = useContext(GlobalContext); // Get saved events from GlobalContext
  
  // Count unique employees
  const totalEmployees = useMemo(() => {
    const employeeSet = new Set(savedEvents.map((event: { title: any; }) => event.title));
    return employeeSet.size;
  }, [savedEvents]);

  // Count unique companies
  const totalCompanies = useMemo(() => {
    const companySet = new Set(savedEvents.map((event: { company: any; }) => event.company));
    return companySet.size;
  }, [savedEvents]);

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
