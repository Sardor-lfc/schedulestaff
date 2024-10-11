import React, { useEffect, useState } from 'react';

// Define the interface for Company
interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
   companyDate?: string;
  companyCategory: string;
  companyPhoto?: string; // Optional field for the company photo
}

const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);

  // Function to fetch company data
  const fetchCompanies = () => {
    fetch('http://localhost:4000/companyshow')
      .then((response) => response.json())
      .then((data: Company[]) => {
        if (Array.isArray(data)) {
          setCompanies(data);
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
    fetchCompanies();
  }, []);

  return (
    <div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-700">Companies List</h2>
        <h3>{companyCount > 1 ? `Total Companies: ${companyCount}` : `Total Company: ${companyCount}`}</h3>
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
            {companies.map((company) => (
              <tr className="border-t" key={company._id}>
                <td className="flex items-center space-x-4">
                  {company.companyPhoto ? (
                    <img
                      src={`http://localhost:4000/${company.companyPhoto}`} // Adjust the path as needed
                      alt={company.companyName}
                      className="h-16 w-16 rounded-lg object-cover" // Adjust size as needed
                    />
                  ) : (
                    <div className="h-16 w-16 bg-gray-200 rounded-lg flex items-center justify-center">
                      <span>No Image</span>
                    </div>
                  )}
                  <span className="text-xl font-semibold">{company.companyName}</span> {/* Display company name */}
                </td>
                <td>{company.companyCity}</td>
                <td>{company.companyCategory}</td>
                <td>{company.companyDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompaniesPage;
