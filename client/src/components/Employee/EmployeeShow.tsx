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
    <div className="p-6 bg-gray-800 rounded-lg shadow-md">
      <div className="flex pt-5 pb-5">
        <div className="relative ml justify-end">
          <div className="font-bold dark:text-gray-300">Company Name</div>
          <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
            <option className="cursor-pointer bg-black-900  " value="DPD">
              DPD
            </option>
            <option className="bg-black-900 cursor-pointer" value="Royal Mail">
              Royal Mail
            </option>
            <option className="bg-black-900 cursor-pointer" value="Google">
              Google
            </option>
          </select>
        </div>
        <div className="relative ml-10 justify-end">
          <div className="font-bold dark:text-gray-300">Gender</div>
          <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
            <option className="cursor-pointer bg-black-900  " value="Male">
              Male
            </option>
            <option className="bg-black-900 cursor-pointer" value="Female">
              Female
            </option>
          </select>
        </div>
        <div className="relative ml-10 justify-end">
          <div className="font-bold dark:text-gray-300">By Role</div>
          <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-60">
            <option
              className="cursor-pointer bg-black-900  "
              value="Software Engineer"
            >
              Software Engineer
            </option>
            <option className="bg-black-900 cursor-pointer" value="Designer">
              Designer
            </option>
            <option
              className="bg-black-900 cursor-pointer"
              value="Warehouse Operative"
            >
              Warehouse Operative
            </option>
          </select>
        </div>
      </div>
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
        message={`Are you sure you want to delete ${props.name} from the database?`}
      />
    </div>
  )
}

export default EmployeeShow
