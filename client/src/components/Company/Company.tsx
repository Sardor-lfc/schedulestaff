import React, { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Grid } from 'semantic-ui-react'
import CompanyShow from './CompanyShow'

function Company(props: any) {
  const [company, setCompany] = useState([])

  const [companyCount, setCompanyCount] = useState(0)

  useEffect(() => {
    getAllCompany()
  }, [])

  const getAllCompany = () => {
    fetch('http://localhost:4000/company')
      .then((response) => {
        response.json().then((company) => {
          setCompany(company)
          setCompanyCount(company.length)
        })
      })
      .catch((error) => {
        console.error(error)
      })
  }

  return (
    <div className="container mx-auto px-4 sm:px-8">
      <div className="py-8">
        <div className="flex justify-between">
          <div className="text-2xl font-semibold leading-tight">
            {companyCount > 1 ? (
              <span> Companies {companyCount}</span>
            ) : (
              <span> Company {companyCount}</span>
            )}
          </div>

          <Link to="/form">
            <button className="ui primary button">
              <i className="icon plus"></i>
              Add Company
            </button>
          </Link>
        </div>
        <div className="">
          <div className="">
            <table className="min-w-full leading-normal">
              {company.length > 0 &&
                company.map((companies: any, index: number) => (
                  <Grid.Column key={index}>
                    <CompanyShow {...companies} />
                  </Grid.Column>
                ))}
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Company
