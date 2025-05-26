import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaTrash, FaEdit, FaBuilding, FaCity, FaTags, FaCalendarAlt } from 'react-icons/fa';
import ConfirmationModal from './modals/ConfirmationModal';
import { Modal, Button, TextField, CircularProgress } from '@mui/material';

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
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companyCount, setCompanyCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState<Company | null>(null);

  const primaryColor = localStorage.getItem('primaryColor') || '#147CE5'; // Default color
  const secondaryColor = localStorage.getItem('secondaryColor') || '#1C1C1E'; // Default color

  const getAllCompanies = async () => {
    try {
      setLoading(true);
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

  const deleteCompany = async (_id: string) => {
    try {
      await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow/${_id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      setModalOpen(false);
      getAllCompanies();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleOpenModal = (company: Company) => {
    setCompanyToDelete(company);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setCompanyToDelete(null);
  };

  const handleOpenEditModal = (company: Company) => {
    setCompanyToEdit(company);
    setEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setEditModalOpen(false);
    setCompanyToEdit(null);
  };

  const handleEditCompany = async () => {
    if (!companyToEdit) return;

    try {
      await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/companyshow/${companyToEdit._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyToEdit),
      });
      getAllCompanies();
      handleCloseEditModal();
    } catch (error) {
      console.error('Error updating company:', error);
    }
  };

  useEffect(() => {
    getAllCompanies();
  }, []);

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-color)' }}>
            Companies {companyCount > 0 && `(${companyCount})`}
          </h1>
          <Link
            to="/form"
            className="flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-sm"
          >
            <FaPlus className="mr-2 h-4 w-4" />
            Add Company
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div data-testid="loading-spinner" className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden shadow-md" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)', borderWidth: '1px' }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)', borderBottomWidth: '1px' }}>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-color)' }}>
                      <div className="flex items-center">
                        <FaBuilding className="mr-2 h-4 w-4" />
                        Company
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-color)' }}>
                      <div className="flex items-center">
                        <FaCity className="mr-2 h-4 w-4" />
                        City
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-color)' }}>
                      <div className="flex items-center">
                        <FaCalendarAlt className="mr-2 h-4 w-4" />
                        Registered Date
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-color)' }}>
                      <div className="flex items-center">
                        <FaTags className="mr-2 h-4 w-4" />
                        Category
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-color)' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody style={{ borderColor: 'var(--border-color)' }}>
                  {companies.map((company) => (
                    <tr key={company._id} className="hover:bg-gray-50 transition-colors" style={{ borderColor: 'var(--border-color)', borderBottomWidth: '1px' }}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img 
                            src={`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${company.companyPhoto}`}
                            alt=""
                            className="h-10 w-10 rounded-lg object-cover" 
                            style={{ borderColor: 'var(--border-color)', borderWidth: '1px' }}
                          />
                          <span className="ml-3 font-medium" style={{ color: 'var(--text-color)' }}>{company.companyName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap" style={{ color: 'var(--text-color)' }}>{company.companyCity}</td>
                      <td className="px-6 py-4 whitespace-nowrap" style={{ color: 'var(--text-color)' }}>{company.companyDate}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {company.companyCategory}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => handleOpenEditModal(company)}
                          className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md transition mr-2"
                          aria-label="Edit"
                        >
                          <FaEdit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleOpenModal(company)}
                          className="p-1.5 text-red-600 hover:bg-red-100 rounded-md transition"
                          aria-label="Delete"
                        >
                          <FaTrash className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <ConfirmationModal
          open={modalOpen}
          onClose={handleCloseModal}
          onConfirm={() => companyToDelete && deleteCompany(companyToDelete._id)}
          companyName={companyToDelete?.companyName}
        />

        <Modal 
          open={editModalOpen} 
          onClose={handleCloseEditModal}
          className="flex items-center justify-center"
        >
          <div className="p-8 rounded-xl w-full max-w-md mx-4" style={{ backgroundColor: 'var(--bg-color)' }}>
            {companyToEdit && (
              <>
                <h4 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-color)' }}>Edit Company</h4>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleEditCompany();
                }}>
                  <TextField
                    fullWidth
                    margin="normal"
                    label="Company Name"
                    variant="outlined"
                    value={companyToEdit.companyName}
                    onChange={(e) => setCompanyToEdit({ ...companyToEdit, companyName: e.target.value })}
                    required
                    className="mb-4"
                    inputProps={{
                      'aria-label': 'Company Name'
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'var(--border-color)' },
                        '&:hover fieldset': { borderColor: '#147CE5' },
                        '&.Mui-focused fieldset': { borderColor: '#147CE5' },
                      },
                      '& .MuiInputLabel-root': { color: 'var(--text-color)' },
                      '& .MuiOutlinedInput-input': { color: 'var(--text-color)' },
                    }}
                  />
                  <TextField
                    fullWidth
                    margin="normal"
                    label="City"
                    variant="outlined"
                    value={companyToEdit.companyCity}
                    onChange={(e) => setCompanyToEdit({ ...companyToEdit, companyCity: e.target.value })}
                    required
                    className="mb-4"
                    inputProps={{
                      'aria-label': 'City'
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'var(--border-color)' },
                        '&:hover fieldset': { borderColor: '#147CE5' },
                        '&.Mui-focused fieldset': { borderColor: '#147CE5' },
                      },
                      '& .MuiInputLabel-root': { color: 'var(--text-color)' },
                      '& .MuiOutlinedInput-input': { color: 'var(--text-color)' },
                    }}
                  />
                  <TextField
                    fullWidth
                    margin="normal"
                    label="Category"
                    variant="outlined"
                    value={companyToEdit.companyCategory}
                    onChange={(e) => setCompanyToEdit({ ...companyToEdit, companyCategory: e.target.value })}
                    required
                    className="mb-6"
                    inputProps={{
                      'aria-label': 'Category'
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'var(--border-color)' },
                        '&:hover fieldset': { borderColor: '#147CE5' },
                        '&.Mui-focused fieldset': { borderColor: '#147CE5' },
                      },
                      '& .MuiInputLabel-root': { color: 'var(--text-color)' },
                      '& .MuiOutlinedInput-input': { color: 'var(--text-color)' },
                    }}
                  />
                  <div className="flex justify-end">
                    <Button
                      variant="contained"
                      type="submit"
                      className="bg-[#147CE5] hover:bg-[#0B69D2] text-white px-6 py-2 rounded-xl"
                    >
                      Save Changes
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </Modal>
      </div>
    </div>
  );
}

export default CompanyShow;
