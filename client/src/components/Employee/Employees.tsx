import { useEffect, useState } from 'react'
import { Grid } from 'semantic-ui-react'
import EmployeeForm from './EmployeeForm'
import EmployeeShow from './EmployeeShow'

function Employees() {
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
  )
}

export default Employees
