import React, { useContext } from 'react';
import GlobalContext from '../Shifts/context/GlobalContext';

const ShiftsPage = () => {
  const { savedEvents } = useContext(GlobalContext);

  return (
    <div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-700">Shifts</h2>
        <table className="w-full mt-4">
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
            {savedEvents.length > 0 ? (
              savedEvents.map((event: {
                id: string;
                title: string;
                company: string;
                time: string;
                timeEnd: string;
                date: string;
              }) => (
                <tr key={event.id} className="border-t">
                  <td className="py-2">{event.title}</td>
                  <td className="py-2">{event.company}</td>
                  <td className="py-2">{event.time}</td>
                  <td className="py-2">{event.timeEnd}</td>
                  <td className="py-2">{event.date}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center text-gray-500 py-4">
                  No shifts available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ShiftsPage;
