const EmployeesPage = () => {
  return (
    <div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-700">Employees List</h2>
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
            {/* Sample Data */}
            <tr className="border-t">
              <td>John Doe</td>
              <td>Acme Inc</td>
              <td>johndoe@example.com</td>
              <td>40</td>
            </tr>
            <tr className="border-t">
              <td>Jane Smith</td>
              <td>Tech Solutions</td>
              <td>janesmith@example.com</td>
              <td>36</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeesPage;
