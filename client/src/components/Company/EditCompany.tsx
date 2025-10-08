import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Building2,
  MapPin,
  Globe,
  Calendar,
  Tag,
  Upload,
  Save,
  X,
  Edit,
  AlertCircle,
  CheckCircle,
  ImageIcon,
  ArrowLeft
} from 'lucide-react'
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
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg font-medium text-slate-700 dark:text-gray-300">Loading company data...</p>
        </div>
      </div>
    )
  }

  if (error && !companyData.companyName) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Failed to Load Company</h2>
          <p className="text-slate-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => navigate('/companyshow')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            Back to Companies
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-900 p-6 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/companyshow')}
            className="p-2 text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-700 rounded-xl transition-all hover:scale-[1.02]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 shadow-md flex items-center justify-center">
              <Edit className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
                Edit Company
              </h1>
              <p className="text-base text-slate-500 dark:text-gray-400">
                Update your company information
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start space-x-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-base font-semibold text-red-900">Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 hover:bg-red-100 rounded-lg p-1 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Form Container */}
        <div className="bg-white dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-2xl shadow-md">
          <div className="p-6 border-b border-slate-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
              Company Information
            </h2>
            <p className="text-base text-slate-500 dark:text-gray-400 mt-1">
              Update the details for {companyData.companyName}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleOnSubmitCompany}>
            <div className="p-6 space-y-6">
              {/* Company Name */}
              <div className="space-y-2">
                <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyData.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  placeholder="Enter company name"
                  className={`w-full px-4 py-3 text-base border rounded-xl focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500 text-slate-900 dark:text-white bg-white dark:bg-gray-700 ${
                    validationErrors.companyName
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-slate-300 dark:border-gray-600 focus:ring-blue-600 focus:border-transparent'
                  }`}
                />
                {validationErrors.companyName && (
                  <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {validationErrors.companyName}
                  </p>
                )}
              </div>

              {/* Logo Upload */}
              <div className="space-y-2">
                <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                  Company Logo
                </label>
                <div
                  className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                    dragActive
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 scale-[1.02]'
                      : validationErrors.file
                      ? 'border-red-300 bg-red-50 dark:bg-red-900/20'
                      : 'border-slate-200 dark:border-gray-600 hover:border-slate-300 dark:hover:border-gray-500 hover:bg-slate-50 dark:hover:bg-gray-700/50'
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
                    <div className="space-y-4 animate-in fade-in-50 duration-300">
                      <div className="relative inline-block">
                        <img src={previewUrl} alt="Preview" className="w-24 h-24 object-cover rounded-2xl mx-auto border-2 border-slate-200 shadow-sm" />
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center shadow-md">
                          <CheckCircle className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <p className="text-base font-medium text-slate-600 dark:text-gray-400">Logo preview</p>
                      <p className="text-sm text-slate-400 dark:text-gray-500">Click to change</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto bg-slate-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-slate-400 dark:text-gray-500" />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-slate-700 dark:text-gray-300">
                          Drop your logo here or click to browse
                        </p>
                        <p className="text-base text-slate-400 dark:text-gray-500 mt-1">
                          JPG, PNG, GIF, WebP up to 10MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {validationErrors.file && (
                  <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {validationErrors.file}
                  </p>
                )}
              </div>

              {/* Location Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Location</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      City
                    </label>
                    <input
                      type="text"
                      value={companyData.companyCity}
                      onChange={(e) => handleInputChange('companyCity', e.target.value)}
                      placeholder="Enter city"
                      className={`w-full px-4 py-3 text-base border rounded-xl focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500 text-slate-900 dark:text-white bg-white dark:bg-gray-700 ${
                        validationErrors.companyCity
                          ? 'border-red-300 focus:ring-red-500'
                          : 'border-slate-300 dark:border-gray-600 focus:ring-blue-600 focus:border-transparent'
                      }`}
                    />
                    {validationErrors.companyCity && (
                      <p className="text-red-600 text-sm mt-1">{validationErrors.companyCity}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <Globe className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      Country
                    </label>
                    <input
                      type="text"
                      value={companyData.companyCountry}
                      onChange={(e) => handleInputChange('companyCountry', e.target.value)}
                      placeholder="Enter country"
                      className={`w-full px-4 py-3 text-base border rounded-xl focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500 text-slate-900 dark:text-white bg-white dark:bg-gray-700 ${
                        validationErrors.companyCountry
                          ? 'border-red-300 focus:ring-red-500'
                          : 'border-slate-300 dark:border-gray-600 focus:ring-blue-600 focus:border-transparent'
                      }`}
                    />
                    {validationErrors.companyCountry && (
                      <p className="text-red-600 text-sm mt-1">{validationErrors.companyCountry}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Details Fields */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Company Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <Tag className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      Category
                    </label>
                    <input
                      type="text"
                      value={companyData.companyCategory}
                      onChange={(e) => handleInputChange('companyCategory', e.target.value)}
                      placeholder="e.g., Technology, Healthcare"
                      className={`w-full px-4 py-3 text-base border rounded-xl focus:outline-none focus:ring-2 transition-all placeholder:text-slate-400 dark:placeholder:text-gray-500 text-slate-900 dark:text-white bg-white dark:bg-gray-700 ${
                        validationErrors.companyCategory
                          ? 'border-red-300 focus:ring-red-500'
                          : 'border-slate-300 dark:border-gray-600 focus:ring-blue-600 focus:border-transparent'
                      }`}
                    />
                    {validationErrors.companyCategory && (
                      <p className="text-red-600 text-sm mt-1">{validationErrors.companyCategory}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-base font-medium text-slate-700 dark:text-gray-300 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-slate-400 dark:text-gray-500" />
                      Registration Date
                    </label>
                    <input
                      type="date"
                      value={companyData.companyDate}
                      onChange={(e) => handleInputChange('companyDate', e.target.value)}
                      className={`w-full px-4 py-3 text-base border rounded-xl focus:outline-none focus:ring-2 transition-all text-slate-900 dark:text-white bg-white dark:bg-gray-700 ${
                        validationErrors.companyDate
                          ? 'border-red-300 focus:ring-red-500'
                          : 'border-slate-300 dark:border-gray-600 focus:ring-blue-600 focus:border-transparent'
                      }`}
                    />
                    {validationErrors.companyDate && (
                      <p className="text-red-600 text-sm mt-1">{validationErrors.companyDate}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 p-6 border-t border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900/50 rounded-b-2xl">
              <button
                type="button"
                onClick={() => navigate('/companyshow')}
                className="flex items-center gap-2 px-8 py-3 text-base font-medium text-slate-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-slate-300 dark:border-gray-600 rounded-xl hover:bg-slate-50 dark:hover:bg-gray-600 hover:border-slate-400 dark:hover:border-gray-500 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-8 py-3 text-base font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Update Company
                  </>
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
