import React, { useState } from 'react'

// Define the Employee interface
interface Employee {
  _id: number
  name: string
  position: string
  company: string
  gender: string
  email: string
}

interface EmployeeEditProps {
  employee: Employee
  onSave: (updatedEmployee: Employee) => void
}

const EmployeeEdit: React.FC<EmployeeEditProps> = ({ employee, onSave }) => {
  const [name, setName] = useState(employee.name)
  const [position, setPosition] = useState(employee.position)
  const [company, setCompany] = useState(employee.company)
  const [gender, setGender] = useState(employee.gender)
  const [email, setEmail] = useState(employee.email)
  const handleSave = () => {
    fetch(`http://localhost:4000/employees/${employee._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, position, company, gender, email }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok')
        }
        return response.json()
      })
      .then((updatedEmployee) => {
        console.log('Employee updated:', updatedEmployee)
        onSave(updatedEmployee) // Call onSave with the updated employee
      })
      .catch((error) => {
        console.error('Error updating employee:', error)
      })
    console.log(
      'Updating employee at:',
      `http://localhost:4000/employees/${employee._id}`,
    )
  }

  return (
    <div className="bg-gray-800 text-gray-100 rounded-lg shadow-lg p-6 flex flex-col items-center font-sans">
      <h2 className="text-2xl font-semibold mb-4">Edit Employee</h2>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="mb-4 p-2 rounded border border-gray-600 bg-gray-800"
      />
      <input
        type="text"
        value={position}
        onChange={(e) => setPosition(e.target.value)}
        className="mb-4 p-2 rounded border border-gray-600 bg-gray-800"
      />
      <input
        type="text"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        className="mb-4 p-2 rounded border border-gray-600 bg-gray-800"
      />
      <input
        type="text"
        value={gender}
        onChange={(e) => setGender(e.target.value)}
        className="mb-4 p-2 rounded border border-gray-600 bg-gray-800"
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="mb-4 p-2 rounded border border-gray-600 bg-gray-800"
      />
      <button
        onClick={handleSave}
        className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 transition"
      >
        Save
      </button>
    </div>
  )
}

export default EmployeeEdit
