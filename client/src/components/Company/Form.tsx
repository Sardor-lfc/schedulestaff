import React, { useState } from 'react'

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
  //function createCompanyForm(e: { preventDefault: () => void }) {
  //  e.preventDefault()
  //}
  return (
    <div className="p-8 rounded border border-gray-200">
      <h1 className="font-medium text-3xl">Add Company</h1>
      <p className="text-gray-600 mt-6">
        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Dignissimos
        dolorem vel cupiditate laudantium dicta.
      </p>

      <form>
        <div className="mt-8 grid lg:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-700 block mb-1 font-medium">
              Name
            </label>
            <input
              type="text"
              className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
              placeholder="Enter company name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm text-gray-700 block mb-1 font-medium">
              Photo of Company
            </label>
            <input
              type="file"
              className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
              value={companyPhoto}
              onChange={(e) => setCompanyPhoto(e.target.value)}
            />
          </div>

          <div className="flex justify-between">
            <div>
              <label className="text-sm text-gray-700 block mb-1 font-medium">
                City
              </label>
              <input
                type="text"
                className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
                placeholder="(ex. London)"
                value={companyCity}
                onChange={(e) => setCompanyCity(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 block mb-1 font-medium">
                Country
              </label>
              <input
                type="text"
                className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
                placeholder="(ex. UK)"
                value={companyCountry}
                onChange={(e) => setCompanyCountry(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 block mb-1 font-medium">
                Category
              </label>
              <input
                type="text"
                className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
                placeholder="(ex. Financial)"
                value={companyCategory}
                onChange={(e) => setCompanyCategory(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-700 block mb-1 font-medium">
              Today's Date
            </label>
            <input
              type="date"
              className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-full"
              placeholder="(01/01/1993)"
              value={companyDate}
              onChange={(e) => setCompanyDate(e.target.value)}
            />
          </div>
        </div>

        <div className="space-x-4 mt-8">
          <button
            type="submit"
            className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50"
            onClick={handleOnSubmitCompany}
          >
            Save
          </button>

          <button className="py-2 px-4 bg-white border border-gray-200 text-gray-600 rounded hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default Form
