import React, { useState, useEffect } from 'react'
import { useParams, Navigate } from 'react-router-dom'

function EditCompany() {
  const { companyId } = useParams()
  const [loading, setLoading] = useState(false)
  const [companyData, setCompanyData] = useState({
    companyName: '',
    companyPhoto: '',
    companyCity: '',
    companyCountry: '',
    companyDate: '',
    companyCategory: '',
  })

  useEffect(() => {
    async function fetchCompanyData() {
      try {
        const response = await fetch(
          `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/company/${companyId}`,
        )
        if (response.status === 200) {
          const data = await response.json()
          setCompanyData(data)
        } else {
          console.error('Error fetching company data')
        }
      } catch (error) {
        console.error('Error fetching company data:', error)
      }
    }

    fetchCompanyData()
  }, [companyId])

  const handleOnSubmitCompany = async (event: any) => {
    event.preventDefault()

    try {
      setLoading(true)

      const formData = new FormData()
      formData.append('companyName', companyData.companyName)
      formData.append('companyPhoto', companyData.companyPhoto)
      formData.append('companyCity', companyData.companyCity)
      formData.append('companyCountry', companyData.companyCountry)
      formData.append('companyDate', companyData.companyDate)
      formData.append('companyCategory', companyData.companyCategory)

      const response = await fetch(
        `http://localhost:4000/company/${companyId}`,
        {
          method: 'PUT',
          body: formData,
          headers: {
            // Include necessary headers...
          },
        },
      )

      if (response.status === 200) {
        alert('Update Successful')
        // Redirect to another page or go back to the company details page
        // Example using react-router-dom Navigate component:
        // <Navigate to={`/company/${companyId}`} />
      } else {
        alert('Update Failed')
      }
    } catch (error) {
      console.error('Error updating company:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form>
      {/* ... (Your form JSX with input fields) ... */}
      <input
        type="text"
        className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
        placeholder="Enter company name"
        value={companyData.companyName}
        onChange={(e) =>
          setCompanyData({ ...companyData, companyName: e.target.value })
        }
      />
      {/* ... (Other input fields) ... */}
      <button
        type="submit"
        onClick={handleOnSubmitCompany}
        className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50"
      >
        Save
      </button>
      {/* ... (Other buttons and form elements) ... */}
    </form>
  )
}

export default EditCompany
