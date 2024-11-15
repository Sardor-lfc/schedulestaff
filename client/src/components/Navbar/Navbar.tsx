import React, { useEffect } from 'react';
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
  Menu as MenuIcon
} from '@mui/icons-material';
import { Button, IconButton, Menu, MenuItem, Drawer, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';

function Navbar() {
  const { setUserInfo, userInfo } = useUserContext();
  const location = useLocation();
  const { pathname } = location;
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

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
    { path: '/dashboard', icon: <Dashboard className="text-white" />, text: 'Dashboard' },
    { path: '/shifts', icon: <Schedule className="text-white" />, text: 'Shifts' },
    { path: '/companyshow', icon: <Business className="text-white" />, text: 'Company' },
    { path: '/employee', icon: <People className="text-white" />, text: 'Employees' },
  ];

  const isActiveLink = (path: string) => pathname.includes(path);

  const renderNavLinks = () => (
    <>
      {navLinks.map((link) => (
        <Link
          key={link.path}
          to={link.path}
          className={`hidden md:flex items-center px-4 py-2 rounded-lg transition duration-200 text-white ${
            isActiveLink(link.path)
              ? 'bg-indigo-600'
              : 'hover:bg-gray-700'
          }`}
        >
          {link.icon}
          <span className="ml-2">{link.text}</span>
        </Link>
      ))}
    </>
  );

  return (
    <div className="font-sans">
      <nav className="bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-white hover:text-indigo-400">
                Shiftify
              </Link>
              <IconButton
                color="inherit"
                className="md:hidden text-white ml-2"
                onClick={() => setMobileMenuOpen(true)}
              >
                <MenuIcon className="text-white" />
              </IconButton>
            </div>

            {userInfo ? (
              <>
                <div className="hidden md:flex items-center space-x-4">
                  {renderNavLinks()}
                  <IconButton color="inherit" className="text-white hover:text-gray-200">
                    <ChatBubbleOutline className="text-white" />
                  </IconButton>
                  <IconButton color="inherit" className="text-white hover:text-gray-200">
                    <Settings className="text-white" />
                  </IconButton>
                  <IconButton
                    onClick={handleProfileMenuOpen}
                    color="inherit"
                    className="text-white hover:text-gray-200"
                  >
                    <AccountCircle className="text-white" />
                  </IconButton>
                </div>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleProfileMenuClose}
                  className="mt-2"
                >
                  <MenuItem className="text-gray-800" disabled>{userInfo.fullName}</MenuItem>
                  <MenuItem className="text-gray-800" onClick={logout}>Logout</MenuItem>
                </Menu>

                <Drawer
                  anchor="left"
                  open={mobileMenuOpen}
                  onClose={() => setMobileMenuOpen(false)}
                >
                  <List className="w-64 bg-gray-800 h-full">
                    {navLinks.map((link) => (
                      <ListItem
                        key={link.path}
                        component={Link}
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`text-white ${isActiveLink(link.path) ? 'bg-indigo-600' : 'hover:bg-gray-700'}`}
                      >
                        <ListItemIcon>{link.icon}</ListItemIcon>
                        <ListItemText primary={link.text} className="text-white" />
                      </ListItem>
                    ))}
                  </List>
                </Drawer>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-white hover:text-gray-200 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
                >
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
