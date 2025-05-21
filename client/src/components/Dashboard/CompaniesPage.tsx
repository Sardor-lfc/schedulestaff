import React, { useEffect, useState } from 'react';
import BusinessIcon from '@mui/icons-material/Business';
import ImageIcon from '@mui/icons-material/Image';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CategoryIcon from '@mui/icons-material/Category';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg font-['Poppins']">
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3 font-['Montserrat']">
              <BusinessIcon className="text-blue-600" />
              Companies List
            </h2>
            <p className="text-lg mt-2 text-gray-600">
              {companyCount} {companyCount === 1 ? 'Company' : 'Companies'} registered
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 uppercase tracking-wider">
                    <BusinessIcon className="mr-2 text-blue-600" fontSize="small" />
                    Company
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 uppercase tracking-wider">
                    <LocationOnIcon className="mr-2 text-red-600" fontSize="small" />
                    Location
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 uppercase tracking-wider">
                    <CategoryIcon className="mr-2 text-purple-600" fontSize="small" />
                    Category
                  </div>
                </th>
                <th className="px-6 py-4 text-left">
                  <div className="flex items-center text-sm font-semibold text-gray-600 uppercase tracking-wider">
                    <CalendarTodayIcon className="mr-2 text-green-600" fontSize="small" />
                    Registered Date
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {companies.map((company) => (
                <tr key={company._id} 
                    className="transition-colors hover:bg-gray-50">
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      {company.companyPhoto ? (
                        <img
                          src={`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${company.companyPhoto}`}
                          alt={company.companyName}
                          className="h-14 w-14 rounded-xl object-cover shadow-sm"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-xl flex items-center justify-center bg-gray-100">
                          <ImageIcon className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                      <span className="text-lg font-medium text-gray-800">{company.companyName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{company.companyCity}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-600">
                      {company.companyCategory}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{company.companyDate}</td>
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
