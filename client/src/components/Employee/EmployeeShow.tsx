import React, { useState } from 'react'
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock } from 'react-icons/fa'
import { IoBusinessOutline } from 'react-icons/io5'
import Modal from './modalPopup/Modal' // Adjust the import path as needed

interface EmployeeProps {
  id: string
  name: string
  position: string
  company: string
  gender: string
  email: string
}

const EmployeeShow: React.FC<EmployeeProps> = (props) => {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => setIsModalOpen(false)

  const handleConfirm = () => {
    closeModal()
    deleteEmployee(props.id)
  }

  const deleteEmployee = (employeeId: string) => {
    fetch(`http://localhost:4000/employees/${employeeId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => response.json())
      .then((data) => {
        console.log('Employee deleted:', data)
      })
      .catch((error) => {
        console.error('Error deleting employee:', error)
      })
  }

  return (
    <div className="bg-gray-800 text-gray-100 rounded-lg shadow-lg p-4 flex flex-col items-center">
      <img
        src="https://react.semantic-ui.com/images/avatar/large/steve.jpg"
        alt="employee"
        className="w-24 h-24 rounded-full border-2 border-gray-600 mb-4"
      />
      <h2 className="text-xl font-bold text-white mb-2 flex items-center">
        <FaUserTie className="mr-2 text-xl" /> {props.name}
      </h2>
      <p className="text-gray-400 mb-4 flex items-center">
        <FaBriefcase className="mr-2 text-lg" /> {props.position}
      </p>
      <div className="space-y-2 mb-4 text-gray-300 text-sm">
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
        <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition">
          Edit
        </button>
        <button
          className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition"
          onClick={openModal}
        >
          Delete
        </button>
      </div>
      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        onConfirm={handleConfirm}
        message={`Are you sure you want to delete ${props.name} from the database?`}
      />
    </div>
  )
}

export default EmployeeShow
