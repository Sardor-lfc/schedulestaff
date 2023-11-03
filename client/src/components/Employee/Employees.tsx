import React, { useEffect, useState } from 'react'
import { Grid } from 'semantic-ui-react'
import EmployeeForm from './EmployeeForm'
import EmployeeShow from './EmployeeShow'

function Employees(props: any) {
  const [employees, setEmployees] = useState([])
  const [employeeCount, setEmployeeCount] = useState(0)

  useEffect(() => {
    getAllEmployees()
  }, [])

  const getAllEmployees = () => {
    fetch('http://localhost:4000/employees')
      .then((response) => {
        response.json().then((employees) => {
          setEmployees(employees)
          setEmployeeCount(employees.length) // Counting employees
        })
      })
      .catch((error) => {
        console.error(error)
      })
  }
  return (
    <div className="container pl-10">
      <div className="pt-5">
        <h2 className="dark:text-gray-300">Employee Details</h2>
      </div>
      <div>
        <div className="flex pt-5 pb-5">
          <div className="relative ml justify-end">
            <div className="font-bold dark:text-gray-300">Company Name</div>
            <select className="cursor-pointer  border-1 rounded-md px-3 py-2   text-black appearance-none w-40">
              <option className="cursor-pointer bg-black-900  " value="DPD">
                DPD
              </option>
              <option
                className="bg-black-900 cursor-pointer"
                value="Royal Mail"
              >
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

          <div className="relative ml-10 justify-end">
            <div className="font-bold dark:text-gray-300">Add</div>
            <EmployeeForm />
          </div>
        </div>
        {employeeCount > 1 ? (
          <h4> Staffes {employeeCount}</h4>
        ) : (
          <h4> Staff {employeeCount}</h4>
        )}
        <>
          <Grid columns={4} doubling>
            {employees.length > 0 &&
              employees.map((employee: any) => (
                <Grid.Column>
                  {' '}
                  <EmployeeShow {...employee} />
                </Grid.Column>
              ))}
          </Grid>
        </>
      </div>
    </div>
  )
}

export default Employees
