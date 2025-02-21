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
    <div className="rounded-2xl border backdrop-blur-sm" 
         style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <BusinessIcon className="text-blue-500" />
              Companies List
            </h2>
            <p className="text-lg mt-2 opacity-75">
              {companyCount} {companyCount === 1 ? 'Company' : 'Companies'} registered
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="px-6 py-4 text-left text-lg font-semibold opacity-75">Company</th>
                <th className="px-6 py-4 text-left text-xs font-medium  uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-left text-xs font-medium  uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-medium  uppercase tracking-wider">Registered Date</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
              {companies.map((company) => (
                <tr key={company._id} 
                    className="transition-colors hover:bg-blue-500/5">
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-4">
                      {company.companyPhoto ? (
                        <img
                          src={`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${company.companyPhoto}`}
                          alt={company.companyName}
                          className="h-14 w-14 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-xl flex items-center justify-center"
                             style={{ backgroundColor: 'var(--border-color)' }}>
                          <ImageIcon className="h-8 w-8" />
                        </div>
                      )}
                      <span className="text-lg font-medium">{company.companyName}</span>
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
