import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import Button from '@mui/material/Button';
import { Dashboard, Schedule, Business, People, ChatBubbleOutline, Settings } from '@mui/icons-material';

function Navbar() {
  const { setUserInfo, userInfo } = useUserContext();
  const location = useLocation();
  const { pathname } = location;

  useEffect(() => {
    // Fetch user profile on component mount
    fetch('http://localhost:4000/profile', {
      credentials: 'include', // Important to include this so cookies (JWT) are sent
    })
      .then((response) => {
        if (response.ok) {
          response.json().then((data) => {
            setUserInfo(data); // Update user info state
          });
        } else if (response.status === 401) {
          console.error('Unauthorized access - maybe the session expired?');
          setUserInfo(null); // Handle unauthorized access
        } else {
          console.error(`Error: ${response.status}`);
        }
      })
      .catch((error) => {
        console.error('Error fetching profile:', error);
      });
  }, [setUserInfo]);

  const inactiveLink = 'flex gap-2 px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800 transition duration-300 ease-in-out';
const activeLink = 'flex gap-2 px-4 py-2 bg-gray-200 text-gray-900 rounded-md shadow-md hover:bg-gray-300 transition duration-300 ease-in-out';


  function logout() {
    fetch('http://localhost:4000/logout', {
      method: 'POST',
      credentials: 'include',
    }).then(() => {
      setUserInfo(null); // Clear user info on logout
    }).catch((error) => {
      console.error('Error logging out:', error);
    });
  }

  // Get username from userInfo
  const username = userInfo?.username;

  return (
    <div className="font-sans">
      <nav className="bg-gray-900 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="text-white text-2xl font-bold">
              <Link to="/" className="hover:text-indigo-400">Shiftify</Link>
            </div>
            <div className="hidden md:flex space-x-8">
              <Link to="/dashboard" className={pathname.includes('/dashboard') ? activeLink : inactiveLink}>
                <Dashboard /> Dashboard
              </Link>
              <Link to="/shifts" className={pathname.includes('/shifts') ? activeLink : inactiveLink}>
                <Schedule /> Shifts
              </Link>
              <Link to="/companyshow" className={pathname.includes('/companyshow') ? activeLink : inactiveLink}>
                <Business /> Company
              </Link>
              <Link to="/employee" className={pathname.includes('/employee') ? activeLink : inactiveLink}>
                <People /> Employees
              </Link>
              <Link to="/chat" className="text-gray-300 hover:text-white">
                <ChatBubbleOutline fontSize="large" />
              </Link>
              <Link to="/setting" className="text-gray-300 hover:text-white">
                <Settings fontSize="large" />
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              {username ? (
                <div className="flex items-center space-x-2">
                  <span className="text-white">Hello, {userInfo.fullName}</span>
                  <Button variant="contained" color="secondary" onClick={logout}>Log out</Button>
                </div>
              ) : (
                <div className="flex space-x-4">
                  <Link to="/login" className="text-white hover:text-indigo-400">Login</Link>
                  <Link to="/register" className="text-white hover:text-indigo-400">Register</Link>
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
