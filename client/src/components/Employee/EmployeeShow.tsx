import React, { useEffect, useState } from 'react';
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock } from 'react-icons/fa';
import { IoBusinessOutline } from 'react-icons/io5';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';

interface EmployeeProps {
  _id: string;
  name?: string;
  position?: string;
  company?: string;
  gender?: string;
  email?: string;
  picture?: string;
}

export function EmployeeShow({
  _id,
  name,
  position,
  company,
  gender,
  email,
  picture,
}: EmployeeProps): JSX.Element {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch employee data when the component mounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:4000/employees/${_id}`); // Fetching specific employee data using ID
        if (!response.ok) {
          throw new Error('Failed to fetch employee information');
        }
        const data = await response.json();
        console.log(data); // Logging the data for debugging
      } catch (error) {
        console.error('Error fetching employee information:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [_id]);

  // Loader while fetching data
  if (loading) {
    return <div className="text-center text-lg">Loading...</div>;
  }

  return (
    <div className="max-w-md mx-auto p-5 bg-gradient-to-r from-gray-800 to-gray-900 text-white shadow-lg rounded-lg">
      <div className="flex items-center mb-4">
        <img
          src={"http://localhost:4000/" + picture}
          alt={`${name || 'Employee'}'s profile`}
          className="w-24 h-24 rounded-full object-cover border-4 border-teal-500 shadow-lg"
        />
        <div className="ml-4">
          <h1 className="text-xl font-semibold">{name || 'Unnamed Employee'}</h1>
          <p className="text-md text-gray-300 flex items-center">
            <FaBriefcase className="mr-1 text-teal-500" />
            {position || 'Unknown Position'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 text-gray-400">
        <div className="flex items-center">
          <IoBusinessOutline className="mr-2 text-teal-500" />
          {company || 'Unknown Company'}
        </div>
        <div className="flex items-center">
          <FaUserTie className="mr-2 text-teal-500" />
          {gender || 'Unknown Gender'}
        </div>
        <div className="flex items-center">
          <FaEnvelope className="mr-2 text-teal-500" />
          {email || 'Unknown Email'}
        </div>
        <div className="flex items-center">
          <FaUserClock className="mr-2 text-teal-500" />
          70 hours worked
        </div>
      </div>

      <div className="flex justify-center mt-4">
        <Button
          variant="outlined"
          color="primary"
          onClick={() => alert(`Contact ${name}`)}
          className="bg-teal-500 text-white border-teal-500 hover:bg-teal-600 transition text-sm w-full"
        >
          Contact
        </Button>
      </div>
    </div>
  );
}
