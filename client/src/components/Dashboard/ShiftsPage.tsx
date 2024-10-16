import React, { useContext } from 'react';
import GlobalContext from '../Shifts/context/GlobalContext'; // Adjust the path based on your folder structure

const ShiftsPage = () => {
  const { savedEvents } = useContext(GlobalContext); // Get saved events from GlobalContext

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
              savedEvents.map((event: { id: React.Key | null | undefined; title: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; company: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; time: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; timeEnd: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; date: string | number | boolean | React.ReactElement<any, string | React.JSXElementConstructor<any>> | React.ReactFragment | React.ReactPortal | null | undefined; }) => (
                <tr key={event.id} className="border-t">
                  <td>{event.title}</td>
                  <td>{event.company}</td>
                  <td>{event.time}</td>
                  <td>{event.timeEnd}</td>
                  <td>{event.date}</td> {/* Date saved for the event */}
                </tr>
              ))
            ) : (
              <tr>
                <td   className="text-center text-gray-500">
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
