import React, { useEffect, useState } from 'react'
import { FaBriefcase, FaEnvelope, FaUserTie, FaUserClock } from 'react-icons/fa'
import { IoBusinessOutline } from 'react-icons/io5'
import Checkbox from '@mui/material/Checkbox'
import FavoriteBorder from '@mui/icons-material/FavoriteBorder'
import Favorite from '@mui/icons-material/Favorite'
import Button from '@mui/material/Button'

interface EmployeeProps {
  _id: string
  name?: string
  position?: string
  company?: string
  gender?: string
  email?: string
  picture?: string
}

export function EmployeeShow({ _id, name, position, company, gender, email, picture }: EmployeeProps): JSX.Element {
  const [postInfo, setPostInfo] = useState<EmployeeProps | null>({
    _id,
    name,
    position,
    company,
    gender,
    email,
    picture,
  })

  const [loading, setLoading] = useState(true)
  const [isLiked, setIsLiked] = useState(false)

 useEffect(() => {
  setLoading(true);
  fetch(`http://localhost:4000/employees/${_id}`)
    .then((response) => {
      if (!response.ok) {
        throw new Error('Failed to fetch employee information');
      }
      return response.json();
    })
    .then((data: EmployeeProps) => {
      console.log(data);  // Log the data to check the picture field
      setPostInfo(data);
      setLoading(false);
    })
    .catch((error) => {
      console.error('Error fetching employee information:', error);
      setLoading(false);
    });
}, [_id]);

  const handleLikeToggle = () => {
    setIsLiked(!isLiked)
  }

  if (loading) {
    return <div className="loader">Loading...</div>
  }

  if (!postInfo) {
    return <div>Error: No employee data found.</div>
  }

  return (
    <div className="max-w-md mx-auto p-5 bg-white shadow-lg rounded-lg dark:bg-gray-800">
      <div className="flex justify-between items-center mb-5">
        <Checkbox
          icon={<FavoriteBorder className="text-red-500" />}
          checkedIcon={<Favorite className="text-red-500" />}
          checked={isLiked}
          onChange={handleLikeToggle}
        />
        <Button
          variant="outlined"
          color="primary"
          onClick={() => alert(`Contact ${postInfo.name}`)}
        >
          Contact
        </Button>
      </div>

      <div className="flex items-center mb-4">
 <img src={picture ? `http://localhost:4000/uploads/${picture}` : '/default-profile.png'} />



        <div className="ml-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            <FaUserTie className="mr-2 text-teal-500" /> {postInfo.name}
          </h2>
          <p className="text-lg text-gray-700 dark:text-gray-300">
            <FaBriefcase className="mr-2 text-teal-500" /> {postInfo.position}
          </p>
        </div>
      </div>

      <div className="space-y-3 text-gray-700 dark:text-gray-300">
        <div className="flex items-center">
          <IoBusinessOutline className="mr-2 text-teal-500" />
          {postInfo.company}
        </div>
        <div className="flex items-center">
          <FaUserTie className="mr-2 text-teal-500" />
          {postInfo.gender}
        </div>
        <div className="flex items-center">
          <FaEnvelope className="mr-2 text-teal-500" />
          {postInfo.email}
        </div>
        <div className="flex items-center">
          <FaUserClock className="mr-2 text-teal-500" />
          70 hours worked
        </div>
      </div>
    </div>
  )
}

export default EmployeeShow
