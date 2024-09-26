import React, { useEffect, useState } from 'react'
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock } from 'react-icons/fa'
import { IoBusinessOutline } from 'react-icons/io5'

interface EmployeeProps {
  _id: string // Assuming _id is a string
  name: string
  position: string
  company: string
  gender: string
  email: string
  picture: string
}

const EmployeeShow: React.FC<EmployeeProps> = (props) => {
  const [postInfo, setPostInfo] = useState<any>(null) // State for fetched employee info
  const [loading, setLoading] = useState(true) // New loading state

  useEffect(() => {
    setLoading(true) // Set loading to true when fetching starts
    fetch(`http://localhost:4000/employees/${props._id}`) // Accessing _id from props
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch employee information')
        }
        return response.json()
      })
      .then((data) => {
        setPostInfo(data) // Set post info correctly
      })
      .catch((error) => {
        console.error('Error fetching employee information:', error)
      })
      .finally(() => {
        setLoading(false) // Set loading to false after fetching
      })
  }, [props._id])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="loader">Loading...</div>
        {/* Add your loading indicator here */}
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto p-5 bg-white shadow-lg rounded-lg">
      <div className="flex items-center mb-5">
        <img
          src={`http://localhost:4000/${props.picture}`}
          alt={props.name}
          className="w-20 h-20 rounded-full border-2 border-teal-400"
        />
        <div className="ml-4">
          <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
            <FaUserTie className="mr-2 text-xl text-teal-500" />
            {props.name}
          </h2>
          <p className="text-gray-600 text-lg flex items-center">
            <FaBriefcase className="mr-2 text-lg text-teal-500" />
            {props.position}
          </p>
        </div>
      </div>
      <div className="space-y-2 mb-4 text-gray-600 text-sm">
        <div className="flex items-center">
          <FaUserTie className="mr-2 text-lg text-teal-500" /> {props.gender}
        </div>
        <div className="flex items-center">
          <IoBusinessOutline className="mr-2 text-lg text-teal-500" />{' '}
          {props.company}
        </div>
        <div className="flex items-center">
          <FaEnvelope className="mr-2 text-lg text-teal-500" /> {props.email}
        </div>
        <div className="flex items-center">
          <FaUserClock className="mr-2 text-lg text-teal-500" /> 70 hours worked
        </div>
      </div>
    </div>
  )
}

export default EmployeeShow
