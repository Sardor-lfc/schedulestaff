import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { FaBuilding, FaCity, FaFlag, FaCalendarAlt, FaFileUpload } from 'react-icons/fa';
import SuccessModal from './modals/SuccessModal'; // Import the modal component

function CompanyForm() {
  const [companyName, setCompanyName] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [companyCountry, setCompanyCountry] = useState('');
  const [companyDate, setCompanyDate] = useState('');
  const [companyCategory, setCompanyCategory] = useState(''); // Category as an input field
  const [files, setFiles] = useState(null);
  const [modalOpen, setModalOpen] = useState(false); // State for modal visibility

  const navigate = useNavigate(); // Initialize useNavigate

  // Set today's date as default when component mounts
  useEffect(() => {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0]; // YYYY-MM-DD format
    setCompanyDate(formattedDate);
  }, []);

  const handleFileChange = (ev: any) => {
    setFiles(ev.target.files);
  };

  const handleOnSubmitCompany = async (event: any) => {
    event.preventDefault();
    const companyData = new FormData();
    companyData.append('companyName', companyName);
    if (files) {
      companyData.append('file', files[0]);
    }
    companyData.append('companyCity', companyCity);
    companyData.append('companyCountry', companyCountry);
    companyData.append('companyDate', companyDate);
    companyData.append('companyCategory', companyCategory); // Append the category input

    try {
      const response = await fetch('http://localhost:4000/companyshow', {
        method: 'POST',
        body: companyData,
        credentials: 'include',
      });

      if (response.status === 200) {
        setModalOpen(true); // Open the modal on successful submission
      } else {
        alert('Failed to register company.');
      }
    } catch (error) {
      console.error('Error submitting company:', error);
      alert('An error occurred while registering the company.');
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false); // Close the modal
    navigate('/companyshow'); // Navigate to the CompanyShow page
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-50 to-blue-100 font-inter">
      <div className="max-w-2xl w-full bg-white shadow-md rounded-lg p-8 lg:p-12">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-8">Add Company</h1>
        <form onSubmit={handleOnSubmitCompany} encType="multipart/form-data">
          <div className="grid grid-cols-1 gap-6">
            {/* Company Name */}
            <div className="relative">
              <label className="text-sm font-semibold text-gray-600 block mb-2">Company Name</label>
              <div className="flex items-center border border-gray-300 rounded-lg shadow-sm focus-within:ring focus-within:ring-blue-300">
                <FaBuilding className="text-gray-400 mx-3" />
                <input
                  type="text"
                  className="w-full p-3 rounded-lg focus:outline-none"
                  placeholder="Enter company name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Company Logo */}
            <div className="relative">
              <label className="text-sm font-semibold text-gray-600 block mb-2">Logo of Company</label>
              <div className="flex items-center border border-gray-300 rounded-lg shadow-sm focus-within:ring focus-within:ring-blue-300">
                <FaFileUpload className="text-gray-400 mx-3" />
                <input
                  type="file"
                  className="w-full p-3 rounded-lg focus:outline-none"
                  onChange={handleFileChange}
                />
              </div>
              <p className="text-gray-600 text-xs italic mt-2">
                SVG, PNG, JPG, or GIF (MAX. 800x400px).
              </p>
            </div>

            {/* City */}
            <div className="relative">
              <label className="text-sm font-semibold text-gray-600 block mb-2">City</label>
              <div className="flex items-center border border-gray-300 rounded-lg shadow-sm focus-within:ring focus-within:ring-blue-300">
                <FaCity className="text-gray-400 mx-3" />
                <input
                  type="text"
                  className="w-full p-3 rounded-lg focus:outline-none"
                  placeholder="(ex. London)"
                  value={companyCity}
                  onChange={(e) => setCompanyCity(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Country */}
            <div className="relative">
              <label className="text-sm font-semibold text-gray-600 block mb-2">Country</label>
              <div className="flex items-center border border-gray-300 rounded-lg shadow-sm focus-within:ring focus-within:ring-blue-300">
                <FaFlag className="text-gray-400 mx-3" />
                <input
                  type="text"
                  className="w-full p-3 rounded-lg focus:outline-none"
                  placeholder="(ex. UK)"
                  value={companyCountry}
                  onChange={(e) => setCompanyCountry(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Category (changed to input field) */}
            <div className="relative">
              <label className="text-sm font-semibold text-gray-600 block mb-2">Category</label>
              <div className="flex items-center border border-gray-300 rounded-lg shadow-sm focus-within:ring focus-within:ring-blue-300">
                <FaFileUpload className="text-gray-400 mx-3" />
                <input
                  type="text"
                  className="w-full p-3 rounded-lg focus:outline-none"
                  placeholder="Enter company category" // Updated placeholder
                  value={companyCategory}
                  onChange={(e) => setCompanyCategory(e.target.value)} // Update state
                  required
                />
              </div>
            </div>

            {/* Date Founded (Automatically Set to Today) */}
            <div className="relative">
              <label className="text-sm font-semibold text-gray-600 block mb-2">Today's date</label>
              <div className="flex items-center border border-gray-300 rounded-lg shadow-sm focus-within:ring focus-within:ring-blue-300">
                <FaCalendarAlt className="text-gray-400 mx-3" />
                <input
                  type="date"
                  className="w-full p-3 rounded-lg focus:outline-none"
                  value={companyDate}
                  onChange={(e) => setCompanyDate(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex space-x-4">
            <button
              type="submit"
              className="w-full lg:w-auto py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg transition duration-200 hover:bg-blue-700 focus:outline-none focus:ring focus:ring-blue-300"
            >
              Save
            </button>
            <button
              className="w-full lg:w-auto py-3 px-6 bg-gray-100 text-red-600 font-semibold rounded-lg transition duration-200 hover:bg-gray-200 focus:outline-none focus:ring focus:ring-gray-300"
            >
              <a href="/company">Cancel</a>
            </button>
          </div>
        </form>
      </div>
      <SuccessModal open={modalOpen} handleClose={handleCloseModal} /> {/* Modal Component */}
    </div>
  );
}

export default CompanyForm;
