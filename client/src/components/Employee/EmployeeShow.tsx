import React, { useState } from 'react'
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock } from 'react-icons/fa'
import { IoBusinessOutline } from 'react-icons/io5'
import DeleteIcon from '@mui/icons-material/Delete'
import EmployeeEdit from './EmployeeEdit' // Import the edit component

// Define the EmployeeProps interface
interface EmployeeProps {
  _id: number
  name: string
  position: string
  company: string
  gender: string
  email: string
}

const EmployeeShow: React.FC<EmployeeProps> = (props) => {
  const [isEditing, setIsEditing] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const deleteEmployee = (_id: number) => {
    fetch(`http://localhost:4000/employees/${_id}`, {
      method: 'DELETE',
      body: JSON.stringify({ employeeId: _id }),
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok')
        }
        return response.json()
      })
      .then((data) => {
        console.log('Employee deleted:', data)
        // Optionally, you might want to refresh the employee list here
      })
      .catch((error) => {
        console.error('Error deleting employee:', error)
      })
      .finally(() => {
        setIsModalOpen(false) // Close modal after deletion
      })
  }

  return (
    <div className="bg-gray-800 text-gray-100 rounded-lg shadow-lg p-6 flex flex-col items-center font-sans">
      {isEditing ? (
        <EmployeeEdit employee={props} onSave={() => setIsEditing(false)} />
      ) : (
        <>
          <img
            src={'https://react.semantic-ui.com/images/avatar/large/steve.jpg'}
            alt="employee"
            className="w-16 h-16 rounded-full border-2 border-teal-400 mr-4"
          />
          <h2 className="text-2xl font-semibold text-white mb-2 flex items-center">
            <FaUserTie className="mr-2 text-xl" /> {props.name}
          </h2>
          <p className="text-gray-300 mb-4 flex items-center text-lg">
            <FaBriefcase className="mr-2 text-lg" /> {props.position}
          </p>
          <div className="space-y-1 mb-4 text-gray-300 text-sm">
            <div className="flex items-center">
              <FaUserTie className="mr-2 text-lg" /> {props.gender}
            </div>
            <div className="flex items-center">
              <IoBusinessOutline className="mr-2 text-lg" /> {props.company}
            </div>
            <div className="flex items-center">
              <FaEnvelope className="mr-2 text-lg" /> {props.email}
            </div>
            <div className="flex items-center">
              <FaUserClock className="mr-2 text-lg" /> 70 hours worked
            </div>
          </div>
          <div className="flex gap-4">
            <button
              className="bg-green-600 text-white px-5 py-2 rounded-md hover:bg-green-700 transition"
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>
            <button
              className="bg-red-600 text-white px-5 py-2 rounded-md flex items-center gap-2 hover:bg-red-700 transition"
              onClick={() => setIsModalOpen(true)} // Open modal on delete
            >
              <DeleteIcon /> Delete
            </button>
          </div>
        </>
      )}

      {/* Modal for delete confirmation */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex justify-center items-center">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Confirm Delete
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete {props.name}?
            </p>
            <div className="flex justify-end gap-4">
              <button
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-400"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                onClick={() => deleteEmployee(props._id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmployeeShow
