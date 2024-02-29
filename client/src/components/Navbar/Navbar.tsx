import { AiOutlineMessage, AiOutlineSetting } from 'react-icons/ai'
import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useUserContext } from '../../UserContext'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import Stack from '@mui/material/Stack'
function Navbar() {
  const { setUserInfo, userInfo } = useUserContext()
  useEffect(() => {
    fetch('http://localhost:4000/profile', {
      credentials: 'include',
    }).then((response) => {
      response.json().then((userInfo) => {
        setUserInfo(userInfo)
      })
    })
  }, [])
  const inactiveLink =
    'flex gap-1 p-2 text-gray-300 transition-colors duration-300 ease-in-out'
  const activeLink =
    inactiveLink +
    ' bg-white rounded-md text-gray-800 transition-colors duration-300 ease-in-out'
  const location = useLocation()
  const { pathname } = location
  function logout() {
    fetch('http://localhost:4000/logout', {
      credentials: 'include',
      method: 'POST',
    })
    setUserInfo(null)
  }
  const username = userInfo?.username

  return (
    <div>
      <nav className="bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex-shrink-0">
              <a href="/" className="text-white">
                My Website
              </a>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <Link
                  to="/dashboard"
                  className={
                    pathname.includes('/dashboard') ? activeLink : inactiveLink
                  }
                >
                  Dashboard
                </Link>
                <Link
                  to="/shifts"
                  className={
                    pathname.includes('/shifts') ? activeLink : inactiveLink
                  }
                >
                  Shifts
                </Link>

                <Link
                  to="/company"
                  className={
                    pathname.includes('/company') ? activeLink : inactiveLink
                  }
                >
                  Company
                </Link>

                <Link
                  to="/employee"
                  className={
                    pathname.includes('/employee') ? activeLink : inactiveLink
                  }
                >
                  Employees
                </Link>
                <Link
                  to="/availability"
                  className={
                    pathname.includes('/availability')
                      ? activeLink
                      : inactiveLink
                  }
                >
                  Availability
                </Link>

                <div className="flex items-center">
                  <Link to="/chat">
                    <div className="ml-10 flex items-baseline space-x-4">
                      <AiOutlineMessage
                        href="/chat"
                        className="text-gray-300 hover:text-white cursor-pointer"
                        size={25}
                      />
                    </div>
                  </Link>
                  <div className="ml-10  flex items-baseline space-x-4  ">
                    <Link to={'/setting'}>
                      <AiOutlineSetting
                        className="text-gray-300 hover:text-white cursor-pointer "
                        size={25}
                      />
                    </Link>
                  </div>
                  <div className="ml-10 flex items-baseline space-x-4">
                    <div className="flex">
                      {username && (
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <h3
                            style={{
                              marginRight: '5px',
                              marginTop: '20px',
                              color: 'white',
                            }}
                          >
                            Hello {userInfo.fullName}
                          </h3>
                          <Stack direction="row" spacing={2}>
                            <Avatar
                              alt={`${userInfo.fullName}`}
                              src="/static/images/avatar/1.jpg"
                            />
                          </Stack>
                          <a
                            href="/logout"
                            onClick={logout}
                            style={{ marginLeft: '5px' }}
                          >
                            <Button variant="contained">Log out</Button>
                          </a>
                        </div>
                      )}
                      {!username && (
                        <>
                          <a href="/login" className="mr-5">
                            Login
                          </a>
                          <a href="/register">Register</a>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <footer> </footer>
    </div>
  )
}

export default Navbar
