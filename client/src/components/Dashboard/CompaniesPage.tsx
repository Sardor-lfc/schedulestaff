const CompaniesPage = () => {
  return (
    <div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-700">Companies List</h2>
        <table className="w-full mt-4">
          <thead>
            <tr>
              <th className="text-left">Company Name</th>
              <th className="text-left">Location</th>
              <th className="text-left">Category</th>
              <th className="text-left">Registered Date</th>
            </tr>
          </thead>
          <tbody>
            {/* Sample Data */}
            <tr className="border-t">
              <td>Acme Inc</td>
              <td>New York</td>
              <td>Technology</td>
              <td>2023-01-15</td>
            </tr>
            <tr className="border-t">
              <td>Tech Solutions</td>
              <td>San Francisco</td>
              <td>Consulting</td>
              <td>2022-08-22</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompaniesPage;
