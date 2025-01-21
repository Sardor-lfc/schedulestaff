import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import { 
  Dashboard,
  Schedule, 
  Business,
  People,
  ChatBubbleOutline,
  Settings,
  AccountCircle,
  Menu as MenuIcon,
  Close as CloseIcon,
  EventNote
} from '@mui/icons-material';
import { Button, IconButton, Menu, MenuItem, Drawer, List, ListItem, ListItemIcon, ListItemText, Avatar } from '@mui/material';
import Profile from '../Profile/Profile';

function Navbar() {
  const context = useUserContext();
  const location = useLocation();
  const { pathname } = location;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!context?.setUserInfo) return;

    const fetchProfile = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/auth/check`, {
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.isAuthenticated) {
            context.setUserInfo(data.user);
          } else {
            context.setUserInfo(null);
          }
        } else {
          context.setUserInfo(null);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        context.setUserInfo(null);
      }
    };

    fetchProfile();
  }, [context?.setUserInfo]);

  if (!context) return null;
  const { userInfo, setUserInfo } = context;

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const logout = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        }
      });

      if (response.ok) {
        setUserInfo(null);
      }
      handleProfileMenuClose();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const navLinks = [
    { path: '/dashboard', icon: <Dashboard />, text: 'Dashboard' },
    { path: '/shifts', icon: <Schedule />, text: 'Shifts' },
    { path: '/companyshow', icon: <Business />, text: 'Company' },
    { path: '/employee', icon: <People />, text: 'Employees' },
    { path: '/chat', icon: <ChatBubbleOutline />, text: 'Chat' },
    { path: '/setting', icon: <Settings />, text: 'Settings' },
    { path: '/leave', icon: <EventNote />, text: 'Leave' },
 
  ];

  const isActiveLink = (path: string) => pathname.includes(path);

  const renderNavLinks = () => (
    <>
      {navLinks.map((link) => (
        <Link
          key={link.path}
          to={link.path}
          className={`flex items-center px-4 py-2 rounded-lg transition-all duration-300 ${
            isActiveLink(link.path)
              ? 'bg-indigo-600 text-white'
              : 'text-gray-300 hover:bg-gray-700 hover:text-white'
          }`}
        >
          <span className={`${isActiveLink(link.path) ? 'text-white' : 'text-gray-300'}`}>
            {link.icon}
          </span>
          <span className="ml-2 font-medium">{link.text}</span>
        </Link>
      ))}
    </>
  );

  return (
    <div className="font-sans">
      <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-gray-900/95 backdrop-blur-sm' : 'bg-gray-900'} h-16`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-3">
                <img src="/logo.png" alt="Shiftify" className="h-8 w-auto" onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/32'; }} />
                <span className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-500 text-transparent bg-clip-text hover:from-indigo-400 hover:to-purple-400 transition-all duration-300">
                  Shiftify
                </span>
              </Link>
            </div>

            {userInfo ? (
              <>
                <div className="hidden md:flex items-center space-x-4">
                  {renderNavLinks()}
                  <div className="relative ml-3">
                    <IconButton onClick={handleProfileMenuOpen} className="flex text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white">
                      <Avatar className="h-8 w-8" alt={userInfo.fullName}>
                        {userInfo.fullName?.charAt(0)}
                      </Avatar>
                    </IconButton>
                  </div>
                </div>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleProfileMenuClose}
                  className="mt-2"
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <div className="px-4 py-2">
                    <p className="text-sm font-medium text-gray-900">{userInfo.fullName}</p>
                    <p className="text-sm font-medium text-gray-500">{userInfo.email}</p>
                  </div>
                  <MenuItem onClick={() => { handleProfileMenuClose(); navigate('/profile'); }}>Profile</MenuItem>
                  <MenuItem onClick={handleProfileMenuClose}>Settings</MenuItem>
                  <div className="border-t border-gray-200">
                    <MenuItem onClick={logout} className="text-red-500 hover:bg-red-50">
                      Sign out
                    </MenuItem>
                  </div>
                </Menu>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200">Login</Link>
                <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
      
    </div>
  );
}

export default Navbar;
