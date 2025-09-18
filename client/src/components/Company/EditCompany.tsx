import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import BusinessIcon from '@mui/icons-material/Business'
import LocationCityIcon from '@mui/icons-material/LocationCity'
import PublicIcon from '@mui/icons-material/Public'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import CategoryIcon from '@mui/icons-material/Category'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import SaveIcon from '@mui/icons-material/Save'
import CancelIcon from '@mui/icons-material/Cancel'
import EditIcon from '@mui/icons-material/Edit'
import ErrorIcon from '@mui/icons-material/Error'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import SuccessModal from './modals/SuccessModal'

interface ValidationErrors {
  companyName?: string
  companyCity?: string
  companyCountry?: string
  companyCategory?: string
  companyDate?: string
  file?: string
}

function EditCompany() {
  const { companyId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successModalOpen, setSuccessModalOpen] = useState(false)
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})
  const [dragActive, setDragActive] = useState(false)
  const [files, setFiles] = useState<FileList | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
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
        setLoading(true)
        setError(null)
        const response = await fetch(
          `/companyshow/${companyId}`,
          {
            credentials: 'include',
          }
        )

        if (response.ok) {
          const data = await response.json()
          setCompanyData(data)
          if (data.companyPhoto) {
            setPreviewUrl(data.companyPhoto)
          }
        } else {
          const errorData = await response.json()
          setError(errorData.message || 'Failed to fetch company data')
        }
      } catch (error) {
        console.error('Error fetching company data:', error)
        setError('Failed to connect to server. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    if (companyId) {
      fetchCompanyData()
    }
  }, [companyId])

  useEffect(() => {
    if (files && files[0]) {
      const fileReader = new FileReader()
      fileReader.onload = () => {
        setPreviewUrl(fileReader.result as string)
      }
      fileReader.readAsDataURL(files[0])
    }
  }, [files])

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {}

    if (!companyData.companyName.trim()) {
      errors.companyName = 'Company name is required'
    } else if (companyData.companyName.trim().length < 2) {
      errors.companyName = 'Company name must be at least 2 characters'
    } else if (companyData.companyName.trim().length > 100) {
      errors.companyName = 'Company name must be less than 100 characters'
    }

    if (!companyData.companyCity.trim()) {
      errors.companyCity = 'City is required'
    } else if (companyData.companyCity.trim().length < 2) {
      errors.companyCity = 'City must be at least 2 characters'
    }

    if (!companyData.companyCountry.trim()) {
      errors.companyCountry = 'Country is required'
    } else if (companyData.companyCountry.trim().length < 2) {
      errors.companyCountry = 'Country must be at least 2 characters'
    }

    if (!companyData.companyCategory.trim()) {
      errors.companyCategory = 'Category is required'
    } else if (companyData.companyCategory.trim().length < 2) {
      errors.companyCategory = 'Category must be at least 2 characters'
    }

    if (!companyData.companyDate) {
      errors.companyDate = 'Registration date is required'
    } else {
      const selectedDate = new Date(companyData.companyDate)
      const today = new Date()
      if (selectedDate > today) {
        errors.companyDate = 'Registration date cannot be in the future'
      }
    }

    if (files && files[0]) {
      const file = files[0]
      const maxSize = 10 * 1024 * 1024 // 10MB
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

      if (!allowedTypes.includes(file.type)) {
        errors.file = 'Only JPG, PNG, GIF, and WebP files are allowed'
      } else if (file.size > maxSize) {
        errors.file = 'File size must be less than 10MB'
      }
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleFileChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    if (ev.target.files) {
      setFiles(ev.target.files)
      setValidationErrors(prev => ({ ...prev, file: undefined }))
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFiles(e.dataTransfer.files)
      setValidationErrors(prev => ({ ...prev, file: undefined }))
    }
  }

  const handleInputChange = (field: keyof typeof companyData, value: string) => {
    setCompanyData(prev => ({ ...prev, [field]: value }))
    // Clear validation error for this field when user starts typing
    if (validationErrors[field as keyof ValidationErrors]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const handleOnSubmitCompany = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)

      const formData = new FormData()
      formData.append('companyName', companyData.companyName.trim())
      formData.append('companyCity', companyData.companyCity.trim())
      formData.append('companyCountry', companyData.companyCountry.trim())
      formData.append('companyDate', companyData.companyDate)
      formData.append('companyCategory', companyData.companyCategory.trim())

      if (files && files[0]) {
        formData.append('file', files[0])
      }

      const response = await fetch(
        `/companyshow/${companyId}`,
        {
          method: 'PUT',
          body: formData,
          credentials: 'include',
        },
      )

      if (response.ok) {
        setSuccessModalOpen(true)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to update company. Please try again.')
      }
    } catch (error) {
      console.error('Error updating company:', error)
      setError('Failed to connect to server. Please check your internet connection.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCloseSuccessModal = () => {
    setSuccessModalOpen(false)
    navigate('/companyshow')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-medium text-gray-700">Loading company data...</p>
        </div>
      </div>
    )
  }

  if (error && !companyData.companyName) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <ErrorIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Failed to Load Company</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/companyshow')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Companies
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 font-['Inter'] antialiased">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-900 mb-4">
            <EditIcon className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-semibold text-slate-900 mb-2">
            Edit Company
          </h1>
          <p className="text-slate-600 text-sm">
            Update your company information
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <ErrorIcon className="w-3 h-3 text-red-600" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Form Container */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">

          {/* Form */}
          <form onSubmit={handleOnSubmitCompany} className="p-6 space-y-6">
            {/* Company Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Company Name
              </label>
              <input
                type="text"
                value={companyData.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                placeholder="Enter company name"
                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 ${
                  validationErrors.companyName
                    ? 'border-red-300 focus:ring-red-500'
                    : 'border-slate-300 focus:ring-slate-500 focus:border-transparent'
                }`}
              />
              {validationErrors.companyName && (
                <p className="text-red-600 text-xs mt-1">
                  {validationErrors.companyName}
                </p>
              )}
            </div>

            {/* Logo Upload */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">
                Company Logo
              </label>
              <div
                className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all ${
                  dragActive
                    ? 'border-slate-400 bg-slate-50'
                    : validationErrors.file
                    ? 'border-red-300 bg-red-50'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {previewUrl ? (
                  <div className="flex flex-col items-center space-y-3">
                    <img src={previewUrl} alt="Preview" className="w-16 h-16 object-cover rounded-lg border border-slate-200" />
                    <p className="text-sm text-slate-600">Logo preview</p>
                    <p className="text-xs text-slate-500">Click to change</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 mx-auto bg-slate-100 rounded-lg flex items-center justify-center">
                      <CloudUploadIcon className="w-6 h-6 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-600 font-medium">
                        Drop your logo here or click to browse
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        JPG, PNG, GIF, WebP up to 10MB
                      </p>
                    </div>
                  </div>
                )}
              </div>
              {validationErrors.file && (
                <p className="text-red-600 text-xs mt-1">
                  {validationErrors.file}
                </p>
              )}
            </div>

            {/* City and Country Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  City
                </label>
                <input
                  type="text"
                  value={companyData.companyCity}
                  onChange={(e) => handleInputChange('companyCity', e.target.value)}
                  placeholder="Enter city"
                  className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 ${
                    validationErrors.companyCity
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-slate-500 focus:border-transparent'
                  }`}
                />
                {validationErrors.companyCity && (
                  <p className="text-red-600 text-xs mt-1">
                    {validationErrors.companyCity}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Country
                </label>
                <input
                  type="text"
                  value={companyData.companyCountry}
                  onChange={(e) => handleInputChange('companyCountry', e.target.value)}
                  placeholder="Enter country"
                  className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 ${
                    validationErrors.companyCountry
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-slate-500 focus:border-transparent'
                  }`}
                />
                {validationErrors.companyCountry && (
                  <p className="text-red-600 text-xs mt-1">
                    {validationErrors.companyCountry}
                  </p>
                )}
              </div>
            </div>

            {/* Category and Date Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Category
                </label>
                <input
                  type="text"
                  value={companyData.companyCategory}
                  onChange={(e) => handleInputChange('companyCategory', e.target.value)}
                  placeholder="e.g., Technology, Healthcare, Finance"
                  className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 ${
                    validationErrors.companyCategory
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-slate-500 focus:border-transparent'
                  }`}
                />
                {validationErrors.companyCategory && (
                  <p className="text-red-600 text-xs mt-1">
                    {validationErrors.companyCategory}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Registration Date
                </label>
                <input
                  type="date"
                  value={companyData.companyDate}
                  onChange={(e) => handleInputChange('companyDate', e.target.value)}
                  className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                    validationErrors.companyDate
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-slate-300 focus:ring-slate-500 focus:border-transparent'
                  }`}
                />
                {validationErrors.companyDate && (
                  <p className="text-red-600 text-xs mt-1">
                    {validationErrors.companyDate}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-6 border-t border-slate-200">
              <button
                type="button"
                onClick={() => navigate('/companyshow')}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-slate-900 border border-transparent rounded-lg hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Updating...
                  </span>
                ) : (
                  'Update Company'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <SuccessModal
        open={successModalOpen}
        handleClose={handleCloseSuccessModal}
        message="Company updated successfully!"
        title="Updated!"
        buttonText="Back to Companies"
      />
    </div>
  )
}

export default EditCompany
