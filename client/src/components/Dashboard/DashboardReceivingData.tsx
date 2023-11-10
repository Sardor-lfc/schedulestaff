import React, { useEffect, useState } from 'react'
import { Grid } from 'semantic-ui-react'
import StaffDetails from './StaffDetails'
function DashboardReceivingData() {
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
    <div>
      {' '}
      {employeeCount > 1 ? (
        <h4> Staffes {employeeCount}</h4>
      ) : (
        <h4> Staff {employeeCount}</h4>
      )}
      <>
        {employees.length > 0 &&
          employees.map((employee: any) => (
            <StaffDetails key={employee.id} {...employee} />
          ))}
      </>
    </div>
  )
}

export default DashboardReceivingData
