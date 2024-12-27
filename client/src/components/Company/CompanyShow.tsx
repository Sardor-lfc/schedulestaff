import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Add, Delete, Edit, Business, LocationCity, Category, CalendarToday } from '@mui/icons-material';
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
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#A3A5AE] to-[#D3D3D3]">
            Companies {companyCount > 0 && `(${companyCount})`}
          </h1>
          <Link
            to="/form"
            className="flex items-center px-6 py-3 bg-[#147CE5] text-white rounded-xl hover:bg-[#0B69D2] transform hover:scale-105 transition-all"
          >
            <Add className="mr-2" />
            Add Company
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <CircularProgress className="text-[#147CE5]" />
          </div>
        ) : (
          <div className="bg-[#1C1C1E] rounded-xl overflow-hidden shadow-xl" 
            style={{ borderColor: 'var(--border-color)', borderWidth: '1px', borderStyle: 'solid' }}>
            <div className="overflow-x-auto" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' , borderColor: 'var(--border-color)' }}>
              <table className="w-full">
                <thead className='border-2' style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)', borderColor: 'var(--border-color)'  }}>
                  <tr>
                    <th className="px-6 py-4 text-left"><Business className="mr-2" />Company</th>
                    <th className="px-6 py-4 text-left"><LocationCity className="mr-2" />City</th>
                    <th className="px-6 py-4 text-left"><CalendarToday className="mr-2" />Registered Date</th>
                    <th className="px-6 py-4 text-left"><Category className="mr-2" />Category</th>
                    <th className="px-6 py-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                  {companies.map((company) => (
                    <tr key={company._id} className="hover:bg-[#2C2C2E] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img 
                            src={`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/${company.companyPhoto}`}
                            alt=""
                            className="h-12 w-12 rounded-xl object-cover"
                            
                          />
                          <span className="ml-4 font-medium">{company.companyName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{company.companyCity}</td>
                      <td className="px-6 py-4">{company.companyDate}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full text-sm bg-[#147CE5] bg-opacity-20 text-[#147CE5]">
                          {company.companyCategory}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleOpenEditModal(company)}
                          className="p-2 text-[#147CE5] hover:bg-[#147CE5] hover:bg-opacity-20 rounded-lg transition-colors mr-2"
                        >
                          <Edit />
                        </button>
                        <button 
                          onClick={() => handleOpenModal(company)}
                          className="p-2 text-[#FF453A] hover:bg-[#FF453A] hover:bg-opacity-20 rounded-lg transition-colors"
                        >
                          <Delete />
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
          <div className="bg-[#1C1C1E] p-8 rounded-xl w-full max-w-md mx-4">
            {companyToEdit && (
              <>
                <h4 className="text-2xl font-bold mb-6 text-white">Edit Company</h4>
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
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'var(--border-color)' },
                        '&:hover fieldset': { borderColor: '#147CE5' },
                        '&.Mui-focused fieldset': { borderColor: '#147CE5' },
                      },
                      '& .MuiInputLabel-root': { color: '#86868B' },
                      '& .MuiOutlinedInput-input': { color: 'white' },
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
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'var(--border-color)' },
                        '&:hover fieldset': { borderColor: '#147CE5' },
                        '&.Mui-focused fieldset': { borderColor: '#147CE5' },
                      },
                      '& .MuiInputLabel-root': { color: '#86868B' },
                      '& .MuiOutlinedInput-input': { color: 'white' },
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
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'var(--border-color)' },
                        '&:hover fieldset': { borderColor: '#147CE5' },
                        '&.Mui-focused fieldset': { borderColor: '#147CE5' },
                      },
                      '& .MuiInputLabel-root': { color: '#86868B' },
                      '& .MuiOutlinedInput-input': { color: 'white' },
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
