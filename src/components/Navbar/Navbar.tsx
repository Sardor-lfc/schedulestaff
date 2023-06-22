import {
  AiOutlineMessage,
  AiOutlineSetting,
  AiOutlineLogout,
} from 'react-icons/ai'
import { Link, useLocation } from 'react-router-dom'

function Navbar() {
  const inactiveLink =
    'flex gap-1 p-2 text-gray-300 transition-colors duration-300 ease-in-out'
  const activeLink =
    inactiveLink +
    ' bg-white rounded-md text-gray-800 transition-colors duration-300 ease-in-out'
  const location = useLocation()
  const { pathname } = location
  return (
    <nav className="bg-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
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
                to="/schedule"
                className={
                  pathname.includes('/schedule') ? activeLink : inactiveLink
                }
              >
                Test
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
                  pathname.includes('/availability') ? activeLink : inactiveLink
                }
              >
                Availability
              </Link>
              <div className="ml-10 flex items-baseline space-x-4">
                <AiOutlineMessage
                  href="/chat"
                  className="text-gray-300 hover:text-white cursor-pointer"
                  size={20}
                />
              </div>
              <div className="ml-10 flex items-baseline space-x-4">
                <AiOutlineSetting
                  href="/setting"
                  className="text-gray-300 hover:text-white cursor-pointer"
                  size={20}
                />
              </div>
              <div className="ml-10 flex items-baseline space-x-4">
                <AiOutlineLogout
                  className="text-gray-300 hover:text-white cursor-pointer"
                  size={20}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
