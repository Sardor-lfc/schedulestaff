const ShiftsPage = () => {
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
  );
};

export default ShiftsPage;
