import React, { useState } from 'react'
import { Navigate } from 'react-router-dom'

function Form() {
  const [companyName, setCompanyName] = useState('')
  const [companyPhoto, setCompanyPhoto] = useState('')
  const [companyCity, setCompanyCity] = useState('')
  const [companyCountry, setCompanyCountry] = useState('')
  const [companyDate, setCompanyDate] = useState('')
  const [companyCategory, setCompanyCategory] = useState('')

  async function handleOnSubmitCompany(event: any) {
    event.preventDefault()

    const organization = await fetch('http://localhost:4000/company', {
      method: 'POST',
      body: JSON.stringify({
        companyName,
        companyPhoto,
        companyCity,
        companyCountry,
        companyDate,
        companyCategory,
      }),
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': 'http://localhost:4000',
      },
    })

    if (organization.status === 200) {
      alert('Register Successfully')
    } else {
      alert('Register Failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-50 to-blue-100 font-inter">
      {/* Main Form Container */}
      <div className="max-w-4xl w-full bg-white shadow-lg rounded-lg p-8 lg:p-12">
        {/* Title */}
        <h1 className="text-4xl font-bold text-gray-800 text-center mb-6">
          Add Company
        </h1>
        <p className="text-gray-500 text-center mb-8">
          Fill out the details below to add your company.
        </p>

        {/* Form */}
        <form onSubmit={handleOnSubmitCompany}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Company Name */}
            <div>
              <label className="text-sm font-semibold text-gray-600 block">
                Name
              </label>
              <input
                type="text"
                className="w-full mt-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-300 focus:outline-none transition duration-150"
                placeholder="Enter company name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            {/* Company Photo */}
            <div>
              <label className="text-sm font-semibold text-gray-600 block">
                Logo of Company
              </label>
              <input
                type="file"
                className="w-full mt-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-300 focus:outline-none transition duration-150"
                onChange={(e) => setCompanyPhoto(e.target.value)}
              />
            </div>

            {/* City */}
            <div>
              <label className="text-sm font-semibold text-gray-600 block">
                City
              </label>
              <input
                type="text"
                className="w-full mt-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-300 focus:outline-none transition duration-150"
                placeholder="(ex. London)"
                value={companyCity}
                onChange={(e) => setCompanyCity(e.target.value)}
              />
            </div>

            {/* Country */}
            <div>
              <label className="text-sm font-semibold text-gray-600 block">
                Country
              </label>
              <input
                type="text"
                className="w-full mt-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-300 focus:outline-none transition duration-150"
                placeholder="(ex. UK)"
                value={companyCountry}
                onChange={(e) => setCompanyCountry(e.target.value)}
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-sm font-semibold text-gray-600 block">
                Category
              </label>
              <select
                className="w-full mt-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-300 focus:outline-none transition duration-150"
                value={companyCategory}
                onChange={(e) => setCompanyCategory(e.target.value)}
              >
                {/* Categories */}
                <option value="">Select Category</option>
                <option value="Technology">Technology</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                {/* Add other options */}
              </select>
            </div>

            {/* Date Founded */}
            <div>
              <label className="text-sm font-semibold text-gray-600 block">
                Date Founded
              </label>
              <input
                type="date"
                className="w-full mt-1 p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-300 focus:outline-none transition duration-150"
                value={companyDate}
                onChange={(e) => setCompanyDate(e.target.value)}
              />
            </div>
          </div>

          {/* Terms & Privacy */}
          <div className="mt-8 flex items-center">
            <input
              id="terms-and-privacy"
              name="terms-and-privacy"
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label
              htmlFor="terms-and-privacy"
              className="ml-2 block text-sm text-gray-900"
            >
              I agree to the{' '}
              <a href="#" className="text-blue-600 hover:text-blue-500">
                Terms
              </a>{' '}
              and{' '}
              <a href="#" className="text-blue-600 hover:text-blue-500">
                Privacy Policy
              </a>
              .
            </label>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex space-x-4">
            <button
              type="submit"
              className="w-full lg:w-auto py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition duration-150"
            >
              Save
            </button>
            <button className="w-full lg:w-auto py-3 px-6 bg-gray-100 text-red-600 font-semibold rounded-lg shadow-md hover:bg-gray-200 focus:ring-2 focus:ring-red-400 transition duration-150">
              <a href="/company">Cancel</a>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Form
