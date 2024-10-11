const DashboardPage = () => {
  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-700">Total Employees</h3>
          <p className="text-2xl mt-2 font-semibold text-blue-500">120</p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-700">Total Companies</h3>
          <p className="text-2xl mt-2 font-semibold text-blue-500">10</p>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h3 className="text-xl font-bold text-gray-700">Shifts Today</h3>
          <p className="text-2xl mt-2 font-semibold text-blue-500">35</p>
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
              </tr>
            </thead>
            <tbody>
              {/* Sample Data */}
              <tr className="border-t">
                <td>John Doe</td>
                <td>Acme Inc</td>
                <td>9:00 AM</td>
                <td>5:00 PM</td>
              </tr>
              <tr className="border-t">
                <td>Jane Smith</td>
                <td>Tech Solutions</td>
                <td>10:00 AM</td>
                <td>6:00 PM</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
