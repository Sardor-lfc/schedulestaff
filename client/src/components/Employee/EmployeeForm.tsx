import React, { useState } from 'react'
import { Box, Modal, Typography, Button } from '@mui/material'
import { Add } from '@mui/icons-material'
import { IoCloseCircleOutline } from 'react-icons/io5'

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '90%',
  maxWidth: '800px',
  bgcolor: 'background.paper',
  borderRadius: '0.5rem',
  boxShadow: 24,
  p: 4,
}

function EmployeeForm() {
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [company, setCompany] = useState('')
  const [gender, setGender] = useState('')
  const [email, setEmail] = useState('')
  const [open, setOpen] = useState(false)
  const [popup, setPopup] = useState<{
    open: boolean
    message: string
    success: boolean
  }>({
    open: false,
    message: '',
    success: true,
  })

  const handleOpen = () => setOpen(true)
  const handleClose = () => {
    setOpen(false)
    setPopup({ ...popup, open: false })
  }

  async function handleOnSubmit(event: React.FormEvent) {
    event.preventDefault()

    const response = await fetch('http://localhost:4000/employee', {
      method: 'POST',
      body: JSON.stringify({ name, position, company, gender, email }),
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': 'http://localhost:4000',
      },
    })

    if (response.status === 200) {
      setPopup({
        open: true,
        message: 'Registered Successfully!',
        success: true,
      })
      handleClose()
    } else {
      setPopup({
        open: true,
        message: 'Registration Failed. Please try again.',
        success: false,
      })
    }
  }

  return (
    <div>
      <Button
        onClick={handleOpen}
        variant="contained"
        color="primary"
        startIcon={<Add />}
        className="flex items-center"
      >
        Add Employee
      </Button>

      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
      >
        <Box sx={modalStyle}>
          <Typography
            id="modal-title"
            variant="h5"
            component="h2"
            className="mb-4 font-bold"
          >
            Add New Employee
          </Typography>

          <form className="space-y-6" onSubmit={handleOnSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="name"
                >
                  Full Name
                </label>
                <input
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="position"
                >
                  Position
                </label>
                <input
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="position"
                  type="text"
                  placeholder="e.g., Manager"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                />
              </div>

              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="company"
                >
                  Company Name
                </label>
                <input
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="company"
                  type="text"
                  placeholder="e.g., Royal Mail"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>

              <div>
                <label
                  className="block text-gray-700 text-sm font-semibold mb-2"
                  htmlFor="gender"
                >
                  Gender
                </label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div>
              <label
                className="block text-gray-700 text-sm font-semibold mb-2"
                htmlFor="email"
              >
                Email
              </label>
              <input
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="email"
                type="email"
                placeholder="e.g., john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="text-gray-600 text-xs italic mt-2">
                Please enter a valid email address.
              </p>
            </div>

            <div>
              <label
                className="block text-gray-700 text-sm font-semibold mb-2"
                htmlFor="file_input"
              >
                Upload File
              </label>
              <input
                className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="file_input"
                type="file"
              />
              <p className="text-gray-600 text-xs italic mt-2">
                SVG, PNG, JPG, or GIF (MAX. 800x400px).
              </p>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="submit"
                variant="contained"
                color="primary"
                className="bg-blue-500 hover:bg-blue-600"
              >
                Save
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                onClick={handleClose}
                className="border-red-600 text-red-600 hover:bg-red-100"
                startIcon={<IoCloseCircleOutline />}
              >
                Close
              </Button>
            </div>
          </form>
        </Box>
      </Modal>

      {/* Popup Notification */}
      {popup.open && (
        <div
          className={`fixed top-0 left-1/2 transform -translate-x-1/2 mt-8 px-4 py-2 rounded-lg shadow-lg text-white ${
            popup.success ? 'bg-green-500' : 'bg-red-500'
          }`}
        >
          <div className="flex items-center justify-between">
            <p>{popup.message}</p>
            <button
              onClick={() => setPopup({ ...popup, open: false })}
              className="ml-4 text-xl"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmployeeForm
