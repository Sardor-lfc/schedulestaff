import Button from '@mui/material/Button'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

interface Company {
  _id: string
  companyName: string
  companyCity: string
  companyRegisteredDate: string
  companyCategory: string
  companyPhoto?: string
  companyDate?: string
}

interface CompanyShowProps {
  _id?: string
}

function CompanyShow(props: CompanyShowProps) {
  const [company, setCompany] = useState<Company[]>([])
  const [companyCount, setCompanyCount] = useState<number>(0)

  // Moved getAllCompany outside useEffect
  const getAllCompany = () => {
    fetch('http://localhost:4000/companyshow')
      .then((response) => response.json())
      .then((data: Company[]) => {
        if (Array.isArray(data)) {
          setCompany(data)
          setCompanyCount(data.length)
        } else {
          console.warn('Unexpected response format:', data)
        }
      })
      .catch((error) => {
        console.error('Error fetching companies:', error)
      })
  }

  const deleteCompany = (_id: string | undefined, companyName: string | undefined) => {
    if (_id && companyName && window.confirm(`Are you sure you want to delete ${companyName}?`)) {
      fetch(`http://localhost:4000/companyshow/${_id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })
        .then((response) => response.json())
        .then(() => {
          getAllCompany() // Refresh the list after deletion
        })
        .catch((error) => {
          console.error('Error:', error)
        })
    }
  }

  useEffect(() => {
    getAllCompany()
  }, []) // Added empty dependency array to prevent re-rendering

  return (
    <div className="bg-white shadow-lg rounded-lg p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          {companyCount > 1 ? `Companies (${companyCount})` : `Company (${companyCount})`}
        </h1>
        <Link to="/form">
          <Button variant="contained" color="primary">
            Add Company
          </Button>
        </Link>
      </div>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50 text-gray-600 text-left text-sm uppercase tracking-wide">
          <tr>
            <th className="py-3 px-6">Company Name</th>
            <th className="py-3 px-6">City</th>
            <th className="py-3 px-6">Registered Date</th>
            <th className="py-3 px-6">Category</th>
            <th className="py-3 px-6">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {company.map((comp) => (
            <tr key={comp._id}>
              <td className="py-4 px-6 flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200">
                  <img
                    className="w-full h-full object-cover"
                    src={"http://localhost:4000/"+comp.companyPhoto || 'default_image_url'} // Handle missing photo
                    alt="Company Logo"
                  />
                </div>
                <span className="font-semibold text-gray-800">{comp.companyName}</span>
              </td>
              <td className="py-4 px-6 text-gray-600">{comp.companyCity}</td>
              <td className="py-4 px-6 text-gray-600">{comp.companyDate}</td>
              <td className="py-4 px-6 text-gray-600">{comp.companyCategory}</td>
              <td className="py-4 px-6 flex space-x-2">
                <Button variant="contained" color="error" onClick={() => deleteCompany(comp._id, comp.companyName)}>
                  Delete
                </Button>
                <Link to={`/edit/${comp._id}`}>
                  <Button variant="contained" color="primary">
                    Edit
                  </Button>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {props._id && (
        <div className="mt-6 flex justify-end">
          <Link to={`/edit/${props._id}`}>
            <Button variant="contained" color="primary">
              Edit Company
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}

export default CompanyShow
