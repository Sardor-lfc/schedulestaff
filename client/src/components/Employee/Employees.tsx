import { useEffect, useState } from 'react'
import EmployeeForm from './EmployeeForm'
import EmployeeShow from './EmployeeShow'
import { Modal, Button, TextField } from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'

interface Employee {
  _id: string
  name: string
  position: string
  company: string
  gender: string
  email: string
  picture: string
}

type FilterOptionsKeys = 'companies' | 'genders' | 'roles'

function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [employeeCount, setEmployeeCount] = useState(0)
  const [filters, setFilters] = useState({
    company: 'All',
    gender: 'All',
    role: 'All',
  })
  const [filterOptions, setFilterOptions] = useState<{
    companies: string[]
    genders: string[]
    roles: string[]
  }>({
    companies: ['All'],
    genders: ['All'],
    roles: ['All'],
  })

  const [openDeleteModal, setOpenDeleteModal] = useState(false)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    null,
  )
  const [openEditModal, setOpenEditModal] = useState(false)
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(null)

  useEffect(() => {
    getAllEmployees()
  }, [filters])

  const getAllEmployees = async () => {
    let url = 'http://localhost:4000/employees'
    const params = new URLSearchParams()

    if (filters.company !== 'All') params.append('company', filters.company)
    if (filters.gender !== 'All') params.append('gender', filters.gender)
    if (filters.role !== 'All') params.append('role', filters.role)

    if (params.toString()) url += `?${params.toString()}`

    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error('Network response was not ok')
      const data: Employee[] = await response.json()
      setEmployees(data)
      setEmployeeCount(data.length)
      updateFilterOptions(data)
    } catch (error) {
      console.error('Error fetching employees:', error)
    }
  }

  const updateFilterOptions = (employees: Employee[]) => {
    const companies = new Set(['All'])
    const genders = new Set(['All'])
    const roles = new Set(['All'])

    employees.forEach((employee) => {
      companies.add(employee.company)
      genders.add(employee.gender)
      roles.add(employee.position)
    })

    setFilterOptions({
      companies: Array.from(companies),
      genders: Array.from(genders),
      roles: Array.from(roles),
    })
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setFilters((prevFilters) => ({
      ...prevFilters,
      [name]: value,
    }))
  }

  const handleDeleteEmployee = async () => {
    if (selectedEmployeeId) {
      try {
        const response = await fetch(
          `http://localhost:4000/employees/${selectedEmployeeId}`,
          {
            method: 'DELETE',
          },
        )
        if (response.ok) {
          setEmployees((prevEmployees) =>
            prevEmployees.filter((emp) => emp._id !== selectedEmployeeId),
          )
          setEmployeeCount((prevCount) => prevCount - 1)
          handleCloseDeleteModal()
        } else {
          throw new Error('Failed to delete employee')
        }
      } catch (error) {
        console.error('Error deleting employee:', error)
      }
    }
  }

  const handleOpenDeleteModal = (employeeId: string) => {
    setSelectedEmployeeId(employeeId)
    setOpenDeleteModal(true)
  }

  const handleCloseDeleteModal = () => {
    setOpenDeleteModal(false)
    setSelectedEmployeeId(null)
  }

  const handleOpenEditModal = (employee: Employee) => {
    setEditedEmployee(employee)
    setOpenEditModal(true)
  }

  const handleCloseEditModal = () => {
    setOpenEditModal(false)
    setEditedEmployee(null)
  }

  const handleEditEmployee = async () => {
    if (editedEmployee) {
      try {
        const response = await fetch(
          `http://localhost:4000/employees/${editedEmployee._id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(editedEmployee),
          },
        )
        if (response.ok) {
          setEmployees((prevEmployees) =>
            prevEmployees.map((emp) =>
              emp._id === editedEmployee._id ? editedEmployee : emp,
            ),
          )
          handleCloseEditModal()
        } else {
          throw new Error('Failed to update employee')
        }
      } catch (error) {
        console.error('Error updating employee:', error)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-gray-100">
      <div className="container mx-auto p-6 bg-gray-800 rounded-lg shadow-xl">
        <h2 className="text-4xl font-bold mb-8 text-center text-teal-400">
          Employee Management
        </h2>

        {/* Filters Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          {Object.keys(filters).map((filterKey) => (
            <div key={filterKey} className="flex flex-col">
              <label className="font-semibold mb-2 text-teal-300 capitalize">
                {filterKey}
              </label>
              <select
                name={filterKey}
                value={filters[filterKey as keyof typeof filters]}
                onChange={handleFilterChange}
                className="border border-teal-400 rounded-md px-2 py-3 h-12 bg-gray-700 text-gray-100 focus:ring focus:ring-teal-500 transition"
              >
                {/* Check if filterOptions[filterKey] is defined and is an array */}
                {Array.isArray(
                  filterOptions[filterKey as FilterOptionsKeys],
                ) ? (
                  filterOptions[filterKey as FilterOptionsKeys].map(
                    (option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ),
                  )
                ) : (
                  <option value="All">All</option> // Fallback if not defined
                )}
              </select>
            </div>
          ))}
          <div className="flex flex-col">
            <label className="font-semibold mb-2 text-teal-300">
              Add New Employee
            </label>
            <div className="flex items-center justify-center">
              <EmployeeForm />
            </div>
          </div>
        </div>

        <h4 className="text-2xl font-semibold mb-4 text-teal-300">
          {employeeCount > 1
            ? `Staff Members (${employeeCount})`
            : `Staff Member (${employeeCount})`}
        </h4>

        {/* Employee Cards Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {employees.length > 0 ? (
            employees.map((employee) => (
              <div
                key={employee._id}
                className="bg-gray-700 rounded-lg shadow-lg p-4 flex flex-col"
              >
                <EmployeeShow {...employee} />
                <div className="mt-2 flex justify-between">
                  <button
                    onClick={() => handleOpenEditModal(employee)}
                    className="text-yellow-500 hover:underline flex items-center"
                  >
                    <EditIcon className="mr-1" /> Edit
                  </button>
                  <button
                    onClick={() => handleOpenDeleteModal(employee._id)}
                    className="text-red-500 hover:underline flex items-center"
                  >
                    <DeleteIcon className="mr-1" /> Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-400">
              No employees found
            </p>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal open={openDeleteModal} onClose={handleCloseDeleteModal}>
        <div className="flex flex-col justify-center items-center h-full">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-white mb-4">
              Confirm Deletion
            </h2>
            <p className="text-gray-400 mb-4">
              Are you sure you want to delete this employee?
            </p>
            <div className="flex justify-between">
              <Button
                onClick={handleCloseDeleteModal}
                variant="outlined"
                color="primary"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteEmployee}
                variant="contained"
                color="secondary"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Edit Employee Modal */}
      <Modal open={openEditModal} onClose={handleCloseEditModal}>
        <div className="flex flex-col justify-center items-center h-full">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-bold text-white mb-4">Edit Employee</h2>
            {editedEmployee && (
              <form>
                <TextField
                  label="Name"
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  value={editedEmployee.name}
                  onChange={(e) =>
                    setEditedEmployee({
                      ...editedEmployee,
                      name: e.target.value,
                    })
                  }
                />
                <TextField
                  label="Position"
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  value={editedEmployee.position}
                  onChange={(e) =>
                    setEditedEmployee({
                      ...editedEmployee,
                      position: e.target.value,
                    })
                  }
                />
                <TextField
                  label="Company"
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  value={editedEmployee.company}
                  onChange={(e) =>
                    setEditedEmployee({
                      ...editedEmployee,
                      company: e.target.value,
                    })
                  }
                />
                <TextField
                  label="Gender"
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  value={editedEmployee.gender}
                  onChange={(e) =>
                    setEditedEmployee({
                      ...editedEmployee,
                      gender: e.target.value,
                    })
                  }
                />
                <TextField
                  label="Email"
                  variant="outlined"
                  fullWidth
                  margin="normal"
                  value={editedEmployee.email}
                  onChange={(e) =>
                    setEditedEmployee({
                      ...editedEmployee,
                      email: e.target.value,
                    })
                  }
                />
                <div className="flex justify-between mt-4">
                  <Button
                    onClick={handleCloseEditModal}
                    variant="outlined"
                    color="primary"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleEditEmployee}
                    variant="contained"
                    color="primary"
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Employees
