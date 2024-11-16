import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
  Close as CloseIcon
} from '@mui/icons-material';
import { Button, IconButton, Menu, MenuItem, Drawer, List, ListItem, ListItemIcon, ListItemText, Avatar } from '@mui/material';

function Navbar() {
  const { setUserInfo, userInfo } = useUserContext();
  const location = useLocation();
  const { pathname } = location;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 20;
      setScrolled(isScrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    fetch('http://localhost:4000/profile', {
      credentials: 'include',
    })
      .then(async (response) => {
        if (response.ok) {
          const data = await response.json();
          setUserInfo(data);
        } else if (response.status === 401) {
          setUserInfo(null);
        }
      })
      .catch((error) => {
        console.error('Error fetching profile:', error);
        setUserInfo(null);
      });
  }, [setUserInfo]);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const logout = async () => {
    try {
      await fetch('http://localhost:4000/logout', {
        method: 'POST',
        credentials: 'include',
      });
      setUserInfo(null);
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
      <nav className={`fixed w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-gray-900/95 backdrop-blur-sm' : 'bg-gray-900'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link 
                to="/" 
                className="flex items-center space-x-3"
              >
                <img 
                  src="/logo.png" 
                  alt="Shiftify" 
                  className="h-8 w-auto"
                  onError={(e) => {
                    e.currentTarget.src = 'https://via.placeholder.com/32';
                  }}
                />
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
                    <IconButton
                      onClick={handleProfileMenuOpen}
                      className="flex text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white"
                    >
                      <Avatar 
                        className="h-8 w-8"
                        src={userInfo.avatar || undefined}
                        alt={userInfo.fullName}
                      >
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
                  <MenuItem onClick={handleProfileMenuClose}>Profile</MenuItem>
                  <MenuItem onClick={handleProfileMenuClose}>Settings</MenuItem>
                  <div className="border-t border-gray-200">
                    <MenuItem onClick={logout} className="text-red-500 hover:bg-red-50">
                      Sign out
                    </MenuItem>
                  </div>
                </Menu>

                {/* Mobile menu button */}
                <div className="md:hidden flex items-center">
                  <IconButton
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="text-gray-300 hover:text-white"
                  >
                    {mobileMenuOpen ? (
                      <CloseIcon className="h-6 w-6" />
                    ) : (
                      <MenuIcon className="h-6 w-6" />
                    )}
                  </IconButton>
                </div>

                {/* Mobile menu */}
                <Drawer
                  anchor="right"
                  open={mobileMenuOpen}
                  onClose={() => setMobileMenuOpen(false)}
                  className="md:hidden"
                >
                  <div className="w-72 bg-gray-900 h-full">
                    <div className="flex items-center justify-between p-4 border-b border-gray-700">
                      <div className="flex items-center space-x-3">
                        <Avatar 
                          className="h-8 w-8"
                          src={userInfo.avatar || undefined}
                          alt={userInfo.fullName}
                        >
                          {userInfo.fullName?.charAt(0)}
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-white">{userInfo.fullName}</p>
                          <p className="text-xs text-gray-400">{userInfo.email}</p>
                        </div>
                      </div>
                      <IconButton
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-gray-400 hover:text-white"
                      >
                        <CloseIcon />
                      </IconButton>
                    </div>
                    <List className="p-2">
                      {navLinks.map((link) => (
                        <ListItem
                          key={link.path}
                          component={Link}
                          to={link.path}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`rounded-lg my-1 ${
                            isActiveLink(link.path)
                              ? 'bg-indigo-600 text-white'
                              : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                          }`}
                        >
                          <ListItemIcon className={isActiveLink(link.path) ? 'text-white' : 'text-gray-400'}>
                            {link.icon}
                          </ListItemIcon>
                          <ListItemText primary={link.text} />
                        </ListItem>
                      ))}
                      <ListItem
                        button
                        onClick={logout}
                        className="text-red-500 hover:bg-red-500/10 rounded-lg mt-2"
                      >
                        <ListItemIcon className="text-red-500">
                          <Settings />
                        </ListItemIcon>
                        <ListItemText primary="Sign out" />
                      </ListItem>
                    </List>
                  </div>
                </Drawer>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
      {/* Add padding to prevent content from hiding under fixed navbar */}
      <div className="h-16"></div>
    </div>
  );
}

export default Navbar;
