import { Link } from 'react-router-dom'
import CompanyShow from './CompanyShow'
import { useEffect, useState } from 'react'
import { Card, Image, Button, Grid } from 'semantic-ui-react'
function Company(props: any) {
  const [company, setCompany] = useState([])
  useEffect(() => {
    getAllCompany()
  }, [])
  const getAllCompany = () => {
    fetch('http://localhost:4000/company').then((response) => {
      response.json().then((company) => {
        setCompany(company)
      })
    })
  }
  return (
    <div className="container mx-auto px-4 sm:px-8">
      <div className="py-8">
        <div className="flex justify-between">
          <div className="text-2xl font-semibold leading-tight">
            Comapany <strong>10</strong>
          </div>

          <Link to="/form">
            <button className="ui primary button">
              <i className="icon plus"></i>
              Add Company
            </button>
          </Link>
        </div>
        <div className="-mx-4 sm:-mx-8 px-4 sm:px-8 py-4 overflow-x-auto">
          <div className="inline-block min-w-full shadow-md rounded-lg overflow-hidden">
            <table className="min-w-full leading-normal">
              <thead>
                <tr>
                  <th className=" px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Company Name
                  </th>
                  <th className=" px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    City
                  </th>
                  <th className=" px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Registered Date
                  </th>
                  <th className=" px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100"></th>
                </tr>
              </thead>
              {company.length > 0 &&
                company.map((companies: any) => (
                  <Grid.Column>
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
