import { ChatBubbleOutline, Settings, Dashboard, Schedule, Business, People } from '@mui/icons-material';
import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useUserContext } from '../../UserContext';
import Button from '@mui/material/Button';

function Navbar() {
  const { setUserInfo, userInfo } = useUserContext();

  useEffect(() => {
    fetch('http://localhost:4000/profile', {
      credentials: 'include',
    }).then((response) => {
      response.json().then((userInfo) => {
        setUserInfo(userInfo);
      });
    });
  }, []);

  const inactiveLink =
    'flex gap-2 px-4 py-2 text-gray-300 hover:text-white transition duration-300 ease-in-out';
  const activeLink =
    inactiveLink + ' bg-white text-gray-900 rounded-md shadow-md';

  const location = useLocation();
  const { pathname } = location;

  function logout() {
    fetch('http://localhost:4000/logout', {
      credentials: 'include',
      method: 'POST',
    });
    setUserInfo(null);
  }

  const username = userInfo?.username;

  return (
    <div className="font-sans">
      <nav className="bg-gray-900 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo Section */}
            <div className="text-white text-2xl font-bold">
              <Link to="/" className="hover:text-indigo-400">
                My Website
              </Link>
            </div>

            {/* Links Section */}
            <div className="hidden md:flex space-x-8">
              <Link
                to="/dashboard"
                className={
                  pathname.includes('/dashboard') ? activeLink : inactiveLink
                }
              >
                <Dashboard /> Dashboard
              </Link>
              <Link
                to="/shifts"
                className={
                  pathname.includes('/shifts') ? activeLink : inactiveLink
                }
              >
                <Schedule /> Shifts
              </Link>
              <Link
                to="/companyshow"
                className={
                  pathname.includes('/companyshow') ? activeLink : inactiveLink
                }
              >
                <Business /> Company
              </Link>
              <Link
                to="/employee"
                className={
                  pathname.includes('/employee') ? activeLink : inactiveLink
                }
              >
                <People /> Employees
              </Link>

              {/* Icons Section with MUI Icons */}
              <Link to="/chat" className="text-gray-300 hover:text-white">
                <ChatBubbleOutline fontSize="large" />
              </Link>
              <Link to="/setting" className="text-gray-300 hover:text-white">
                <Settings fontSize="large" />
              </Link>
            </div>

            {/* User Section */}
            <div className="flex items-center space-x-4">
              {username ? (
                <div className="flex items-center space-x-2">
                  <span className="text-white">Hello {userInfo.fullName}</span>
                  <Button variant="contained" color="secondary" onClick={logout}>
                    Log out
                  </Button>
                </div>
              ) : (
                <div className="flex space-x-4">
                  <Link to="/login" className="text-white hover:text-indigo-400">
                    Login
                  </Link>
                  <Link to="/register" className="text-white hover:text-indigo-400">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}

export default Navbar;
