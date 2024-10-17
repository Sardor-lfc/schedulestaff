import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Add, Delete, Edit } from '@mui/icons-material';
import ConfirmationModal from './modals/ConfirmationModal'; // Confirmation Modal for Delete
import { Modal, Button, TextField } from '@mui/material'; // For Edit Modal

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
  theme: string;
}

function CompanyShow({ theme }: CompanyShowProps) {
  const [company, setCompany] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState<Company | null>(null); // State for edit modal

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

  // Edit Modal Handlers
  const handleOpenEditModal = (company: Company) => {
    setCompanyToEdit(company);
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setCompanyToEdit(null);
  };

  const handleEditCompany = () => {
    if (companyToEdit) {
      fetch(`http://localhost:4000/companyshow/${companyToEdit._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyToEdit),
      })
        .then((response) => response.json())
        .then(() => {
          getAllCompany();
          handleCloseEditModal();
        })
        .catch((error) => {
          console.error('Error updating company:', error);
        });
    }
  };

  useEffect(() => {
    getAllCompany();
  }, []);

  return (
    <div className={`min-h-screen p-8 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gradient-to-r from-blue-50 to-indigo-50 text-black'}`}>
      {/* Main Container */}
      <div className={`max-w-7xl mx-auto rounded-xl shadow-md overflow-hidden ${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-black'}`}>
        <div className="p-8">
          {/* Header Section */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-extrabold">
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

          {/* Table Section */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-base font-medium uppercase tracking-wider">Company</th>
                  <th className="px-6 py-3 text-left text-base font-medium uppercase tracking-wider">City</th>
                  <th className="px-6 py-3 text-left text-base font-medium uppercase tracking-wider">Registered Date</th>
                  <th className="px-6 py-3 text-left text-base font-medium uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-base font-medium uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                {company.map((comp) => (
                  <tr key={comp._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-full object-cover" src={`http://localhost:4000/${comp.companyPhoto}`} alt="" />
                        </div>
                        <div className="ml-4">
                          <div className="text-lg font-medium">{comp.companyName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-base">{comp.companyCity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-base">{comp.companyDate}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 dark:bg-green-700 text-green-800 dark:text-green-300">
                        {comp.companyCategory}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-base font-medium">
                      <button onClick={() => handleOpenModal(comp)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-600 mr-4">
                        <Delete />
                      </button>
                      <button onClick={() => handleOpenEditModal(comp)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-600">
                        <Edit />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Delete */}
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

      {/* Edit Modal */}
      <Modal open={editModalOpen} onClose={handleCloseEditModal}>
        <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg mx-auto my-20 w-1/3`}>
          {companyToEdit && (
            <>
              <h4 className="text-lg font-semibold mb-4">Edit Company</h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleEditCompany();
                }}
              >
                <TextField
                  fullWidth
                  margin="normal"
                  label="Company Name"
                  variant="outlined"
                  value={companyToEdit.companyName}
                  onChange={(e) =>
                    setCompanyToEdit({ ...companyToEdit, companyName: e.target.value })
                  }
                  required
                />
                <TextField
                  fullWidth
                  margin="normal"
                  label="City"
                  variant="outlined"
                  value={companyToEdit.companyCity}
                  onChange={(e) =>
                    setCompanyToEdit({ ...companyToEdit, companyCity: e.target.value })
                  }
                  required
                />
                <TextField
                  fullWidth
                  margin="normal"
                  label="Category"
                  variant="outlined"
                  value={companyToEdit.companyCategory}
                  onChange={(e) =>
                    setCompanyToEdit({ ...companyToEdit, companyCategory: e.target.value })
                  }
                  required
                />
                <div className="flex justify-end mt-4">
                  <Button variant="contained" color="primary" type="submit">
                    Save Changes
                  </Button>
                </div>
              </form>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default CompanyShow;
