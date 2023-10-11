import React, { useState } from 'react'

function Form() {
  const handleCloseButton = () => {
    console.log('closed')
  }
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

              <select
                placeholder="(ex. Financial)"
                value={companyCategory}
                onChange={(e) => setCompanyCategory(e.target.value)}
                className="bg-gray-100 border border-gray-200 rounded py-1 px-3 block focus:ring-blue-500 focus:border-blue-500 text-gray-700 w-100"
                style={{ fontSize: '16px', height: '30px', width: '150px' }}
              >
                <option value="Technology">Technology</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Retail">Retail</option>
                <option value="Automotive">Automotive</option>
                <option value="Energy">Energy</option>
                <option value="Consumer Goods">Consumer Goods</option>
                <option value="Aerospace and Defense">
                  Aerospace and Defense
                </option>
                <option value="Entertainment">Entertainment</option>
                <option value="Hospitality">Hospitality</option>
                <option value="Telecommunications">Telecommunications</option>
                <option value="Food and Beverage">Food and Beverage</option>
                <option value="Pharmaceuticals">Pharmaceuticals</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Manufacturing">Manufacturing</option>
                <option value="Education">Education</option>
                <option value="Transportation">Transportation</option>
                <option value="Fashion and Apparel">Fashion and Apparel</option>
                <option value="E-commerce">E-commerce</option>
                <option value="Gaming">Gaming</option>
                <option value="Software">Software</option>
                <option value="Internet Services">Internet Services</option>
                <option value="Artificial Intelligence">
                  Artificial Intelligence
                </option>
                <option value="Biotechnology">Biotechnology</option>
                <option value="Engineering">Engineering</option>
                <option value="Construction">Construction</option>
                <option value="Consulting">Consulting</option>
                <option value="Non-profit Organizations">
                  Non-profit Organizations
                </option>
              </select>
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
        <div className="flex items-center">
          <input
            id="terms-and-privacy"
            name="terms-and-privacy"
            type="checkbox"
            className=""
          />
          <label
            htmlFor="terms-and-privacy"
            className="ml-2 block text-sm text-gray-900"
          >
            I agree to the
            <a href="#" className="text-indigo-600 hover:text-indigo-500">
              Terms
            </a>
            and
            <a href="#" className="text-indigo-600 hover:text-indigo-500">
              Privacy Policy
            </a>
            .
          </label>
        </div>
        <div className="space-x-8 mt-8">
          <button
            type="submit"
            className="py-2 px-4 bg-blue-500 text-white rounded hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50"
            onClick={handleOnSubmitCompany}
          >
            Save
          </button>

          <button
            className="py-2 px-4 bg-white border border-gray-200 text-gray-600 rounded hover:bg-gray-100 active:bg-gray-200 disabled:opacity-50"
            onClick={handleCloseButton}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default Form
