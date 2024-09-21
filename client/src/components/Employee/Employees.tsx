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

    console.log('Request URL:', url) // Debugging

    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error('Network response was not ok')
      }
      const data: Employee[] = await response.json()
      console.log('Fetched Data:', data) // Debugging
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
      roles.add(employee.position) // Assuming position is used for roles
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
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <div className="container mx-auto p-6 bg-gray-800 rounded-lg shadow-lg">
        <h2 className="text-3xl font-bold mb-6">Employee Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mb-6">
          <div className="flex flex-col">
            <label className="font-semibold mb-2">Company</label>
            <select
              name="company"
              value={filters.company}
              onChange={handleFilterChange}
              className="border rounded-md px-4 py-2 bg-gray-700 text-gray-100"
            >
              {filterOptions.companies.map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="font-semibold mb-2">Gender</label>
            <select
              name="gender"
              value={filters.gender}
              onChange={handleFilterChange}
              className="border rounded-md px-4 py-2 bg-gray-700 text-gray-100"
            >
              {filterOptions.genders.map((gender) => (
                <option key={gender} value={gender}>
                  {gender}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="font-semibold mb-2">By Role</label>
            <select
              name="role"
              value={filters.role}
              onChange={handleFilterChange}
              className="border rounded-md px-4 py-2 bg-gray-700 text-gray-100"
            >
              {filterOptions.roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col mt-4 md:mt-0">
            <label className="font-semibold mb-2">Add New Employee</label>
            <EmployeeForm />
          </div>
        </div>

        <h4 className="text-xl font-semibold mb-4">
          {employeeCount > 1
            ? `Staffs (${employeeCount})`
            : `Staff (${employeeCount})`}
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {employees.length > 0 ? (
            employees.map((employee) => (
              <EmployeeShow _id={0} key={employee.id} {...employee} />
            ))
          ) : (
            <p className="col-span-full text-center">No employees found</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Employees
