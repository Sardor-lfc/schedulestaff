import { useEffect, useState } from 'react'
import EmployeeForm from './EmployeeForm'
import EmployeeShow from './EmployeeShow'

interface Employee {
  id: string
  name: string
  position: string
  company: string
  gender: string
  email: string
  pictureUrl: string
}

function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [employeeCount, setEmployeeCount] = useState(0)
  const [filters, setFilters] = useState({
    company: 'All',
    gender: 'All',
    role: 'All',
  })
  const [filterOptions, setFilterOptions] = useState({
    companies: ['All'],
    genders: ['All'],
    roles: ['All'],
  })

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

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-gray-100">
      <div className="container mx-auto p-6 bg-gray-800 rounded-lg shadow-xl">
        <h2 className="text-4xl font-bold mb-8 text-center text-teal-400">
          Employee Management
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
          <div className="flex flex-col">
            <label className="font-semibold mb-2 text-teal-300">Company</label>
            <select
              name="company"
              value={filters.company}
              onChange={handleFilterChange}
              className="border border-teal-400 rounded-md px-2 py-3 h-12 bg-gray-700 text-gray-100 focus:ring focus:ring-teal-500 transition"
            >
              {filterOptions.companies.map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="font-semibold mb-2 text-teal-300">Gender</label>
            <select
              name="gender"
              value={filters.gender}
              onChange={handleFilterChange}
              className="border border-teal-400 rounded-md px-2 py-3 h-12 bg-gray-700 text-gray-100 focus:ring focus:ring-teal-500 transition"
            >
              {filterOptions.genders.map((gender) => (
                <option key={gender} value={gender}>
                  {gender}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="font-semibold mb-2 text-teal-300">Role</label>
            <select
              name="role"
              value={filters.role}
              onChange={handleFilterChange}
              className="border border-teal-400 rounded-md px-2 py-3 h-12 bg-gray-700 text-gray-100 focus:ring focus:ring-teal-500 transition"
            >
              {filterOptions.roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {employees.length > 0 ? (
            employees.map((employee) => (
              <div
                key={employee.id}
                className="bg-gray-700 rounded-lg shadow-lg flex p-4 transition-transform transform hover:scale-105"
              >
                <div className="flex flex-col justify-center">
                  <EmployeeShow _id={0} key={employee.id} {...employee} />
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
    </div>
  )
}

export default Employees
