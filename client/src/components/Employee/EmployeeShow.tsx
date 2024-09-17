import React, { useState } from 'react'
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock } from 'react-icons/fa'
import { IoBusinessOutline } from 'react-icons/io5'
import Modal from './modalPopup/Modal' // Adjust the import path as needed

function EmployeeShow(props: any) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openModal = () => {
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
  }

  const handleConfirm = () => {
    closeModal()
    deleteEmployee(props.id, props.name)
  }

  const deleteEmployee = (_id: any, name: any) => {
    fetch('http://localhost:4000/employees/', {
      method: 'DELETE',
      body: JSON.stringify({ employeeId: _id }),
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => response.json().then())
      .then((data) => {
        console.log(data)
      })
      .catch((error) => {
        console.error('Error:', error)
      })
  }

  return (
    <div className="p-6 bg-gray-800 rounded-lg shadow-md">
      <div className="flex items-center justify-between">
        {/* Employee Image */}
        <div className="flex items-center">
          <img
            src="https://react.semantic-ui.com/images/avatar/large/steve.jpg"
            alt="employee"
            className="w-16 h-16 rounded-full mr-4"
          />
          <div>
            <h2 className="text-xl font-bold text-white flex items-center">
              <FaUserTie className="mr-2" /> {props.name}
            </h2>
            <div className="text-gray-400 flex items-center">
              <FaBriefcase className="mr-2" /> {props.position}
            </div>
          </div>
        </div>
      </div>

      {/* Employee Details */}
      <div className="mt-4 space-y-2 text-gray-300">
        <div className="flex items-center">
          <FaUserTie className="mr-2" /> {props.gender}
        </div>
        <div className="flex items-center">
          <IoBusinessOutline className="mr-2" /> {props.company}
        </div>
        <div className="flex items-center">
          <FaEnvelope className="mr-2" /> {props.email}
        </div>
        <div className="flex items-center">
          <FaUserClock className="mr-2" /> 70 hours worked
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-6 flex space-x-4">
        <button className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition">
          Edit
        </button>
        <button
          className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition"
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
        message={`Are you sure you want to delete ${props.name} from Database?`}
      />
    </div>
  )
}

export default EmployeeShow
