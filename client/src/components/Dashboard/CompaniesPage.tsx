import React, { useEffect, useState } from 'react';
import BusinessIcon from '@mui/icons-material/Business';
import ImageIcon from '@mui/icons-material/Image';

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyDate?: string;
  companyCategory: string;
  companyPhoto?: string;
}

const CompaniesPage: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setCompanies(data);
        setCompanyCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold   items-center">
              <BusinessIcon className="mr-2  " />
              Companies List
            </h2>
            <p className="  mt-1">
              {companyCount} {companyCount === 1 ? 'Company' : 'Companies'} registered
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className=" ">
                <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">Company</th>
                <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium  uppercase tracking-wider">Registered Date</th>
              </tr>
            </thead>
            <tbody className=" divide-y divide-gray-200">
              {companies.map((company) => (
                <tr key={company._id} className="hover:--bg-color transition-colors">
                   
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-4">
                      {company.companyPhoto ? (
                        <img
                          src={`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${company.companyPhoto}`}
                          alt={company.companyName}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="h-12 w-12 bg-gray-200 rounded-lg flex items-center justify-center">
                          <ImageIcon className=" " />
                        </div>
                      )}
                      <span className="font-medium  ">{company.companyName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4  ">{company.companyCity}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-sm font-medium    ">
                      {company.companyCategory}
                    </span>
                  </td>
                  <td className="px-6 py-4  ">{company.companyDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CompaniesPage;
