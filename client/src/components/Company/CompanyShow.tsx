import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Add, Delete, Edit } from '@mui/icons-material';
import ConfirmationModal from './modals/ConfirmationModal'; // Import your modal component

interface Company {
  _id: string;
  companyName: string;
  companyCity: string;
  companyRegisteredDate: string;
  companyCategory: string;
  companyPhoto?: string;
  companyDate?: string;
}

interface CompanyShowProps {
  _id?: string;
}

function CompanyShow(props: CompanyShowProps) {
  const [company, setCompany] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  const getAllCompany = () => {
    fetch('http://localhost:4000/companyshow')
      .then((response) => response.json())
      .then((data: Company[]) => {
        if (Array.isArray(data)) {
          setCompany(data);
          setCompanyCount(data.length);
        } else {
          console.warn('Unexpected response format:', data);
        }
      })
      .catch((error) => {
        console.error('Error fetching companies:', error);
      });
  };

  const deleteCompany = (_id: string) => {
    fetch(`http://localhost:4000/companyshow/${_id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => response.json())
      .then(() => {
        setModalOpen(false);
        getAllCompany();
      })
      .catch((error) => {
        console.error('Error:', error);
      });
  };

  const handleOpenModal = (company: Company) => {
    setCompanyToDelete(company);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setCompanyToDelete(null);
  };

  useEffect(() => {
    getAllCompany();
  }, []);

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 min-h-screen p-8">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-extrabold text-gray-900">
              {companyCount > 1 ? `Companies (${companyCount})` : `Company (${companyCount})`}
            </h1>
            <Link
              to="/form"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full inline-flex items-center transition duration-300 ease-in-out transform hover:scale-105"
            >
              <Add className="mr-2" />
              Add Company
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-base font-medium text-gray-500 uppercase tracking-wider">Company</th>
                  <th scope="col" className="px-6 py-3 text-left text-base font-medium text-gray-500 uppercase tracking-wider">City</th>
                  <th scope="col" className="px-6 py-3 text-left text-base font-medium text-gray-500 uppercase tracking-wider">Registered Date</th>
                  <th scope="col" className="px-6 py-3 text-left text-base font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th scope="col" className="px-6 py-3 text-left text-base font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {company.map((comp) => (
                  <tr key={comp._id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-full object-cover" src={`http://localhost:4000/${comp.companyPhoto}` || '/placeholder.png'} alt="" />
                        </div>
                        <div className="ml-4">
                          <div className="text-lg font-medium text-gray-900">{comp.companyName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-base text-gray-500">{comp.companyCity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-base text-gray-500">{comp.companyDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        {comp.companyCategory}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-base font-medium">
                      <button onClick={() => handleOpenModal(comp)} className="text-red-600 hover:text-red-900 mr-4 transition duration-300 ease-in-out transform hover:scale-110">
                        <Delete />
                      </button>
                      <Link to={`/edit/${comp._id}`} className="text-indigo-600 hover:text-indigo-900 transition duration-300 ease-in-out transform hover:scale-110">
                        <Edit />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {props._id && (
        <div className="mt-6 flex justify-end">
          <Link to={`/edit/${props._id}`} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-full inline-flex items-center transition duration-300 ease-in-out transform hover:scale-105">
            <Edit className="mr-2" />
            Edit Company
          </Link>
        </div>
      )}
      {/* Confirmation Modal */}
      <ConfirmationModal
        open={modalOpen}
        onClose={handleCloseModal}
        onConfirm={() => {
          if (companyToDelete) {
            deleteCompany(companyToDelete._id);
          }
        }}
        companyName={companyToDelete?.companyName}
      />
    </div>
  );
}

export default CompanyShow;
