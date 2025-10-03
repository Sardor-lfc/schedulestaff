import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  Users,
  MessageCircle,
  Settings,
  Menu as MenuIcon,
  X as CloseIcon,
  CalendarCheck,
  LogOut,
  User
} from 'lucide-react';
import { AppBar, Toolbar, Typography, Box, IconButton, Avatar, Menu, MenuItem, Drawer, List, ListItem, ListItemIcon, ListItemText, Button, useMediaQuery, useTheme } from '@mui/material';

function Navbar() {
  const context = useUserContext();
  const location = useLocation();
  const { pathname } = location;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [, setScrolled] = useState(false);
  const theme = useTheme();
  const [, setIsMobile] = useState(useMediaQuery(theme.breakpoints.down('md')));

  const isAuthPage = pathname === '/login' || pathname === '/register';
  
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
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/auth/check`, {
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
  }, [context?.setUserInfo, context]);

  if (!context) return null;
  const { userInfo, setUserInfo } = context;

  if (isAuthPage) return null;

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const logout = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/auth/logout`, {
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
    { path: '/dashboard', icon: <LayoutDashboard size={20} />, text: 'Dashboard' },
    { path: '/shifts', icon: <CalendarDays size={20} />, text: 'Shifts' },
    { path: '/companyshow', icon: <Building2 size={20} />, text: 'Company' },
    { path: '/employee', icon: <Users size={20} />, text: 'Employees' },
    { path: '/chat', icon: <MessageCircle size={20} />, text: 'Chat' },
    { path: '/leave', icon: <CalendarCheck size={20} />, text: 'Leave' },
    { path: '/setting', icon: <Settings size={20} />, text: 'Settings' },
  ];

  const isActiveLink = (path: string) => pathname.includes(path);

  const renderNavLinks = () => (
    <>
      {navLinks.map((link) => (
        <Button
          key={link.path}
          component={Link}
          to={link.path}
          startIcon={link.icon}
          sx={{
            color: isActiveLink(link.path) ? '#2563eb' : 'var(--text-color)',
            backgroundColor: isActiveLink(link.path) ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
            borderRadius: '12px',
            px: 3,
            py: 1.5,
            mr: 1,
            minWidth: '120px',
            textTransform: 'none',
            fontFamily: 'Inter, sans-serif',
            fontSize: '15px',
            fontWeight: isActiveLink(link.path) ? 600 : 500,
            letterSpacing: '-0.01em',
            '&:hover': {
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              color: '#2563eb',
              transform: 'scale(1.02)',
            },
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {link.text}
        </Button>
      ))}
    </>
  );

  const renderMobileMenuLinks = () => (
    <List sx={{ py: 2 }}>
      {navLinks.map((link) => (
        <ListItem 
          button 
          key={link.path}
          component={Link}
          to={link.path}
          onClick={() => setMobileMenuOpen(false)}
          sx={{
            borderRadius: '12px',
            mx: 2,
            mb: 1,
            backgroundColor: isActiveLink(link.path) ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
            '&:hover': {
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
            },
          }}
        >
          <ListItemIcon sx={{ color: isActiveLink(link.path) ? '#2563eb' : 'var(--text-color)' }}>
            {link.icon}
          </ListItemIcon>
          <ListItemText
            primary={link.text}
            sx={{
              color: isActiveLink(link.path) ? '#2563eb' : 'var(--text-color)',
              '& .MuiListItemText-primary': {
                fontFamily: 'Inter, sans-serif',
                fontSize: '15px',
                fontWeight: isActiveLink(link.path) ? 600 : 500,
                letterSpacing: '-0.01em',
              }
            }}
          />
        </ListItem>
      ))}
    </List>
  );

  return (
    <AppBar 
      position="fixed" 
      elevation={0}
      sx={{
        backgroundColor: 'var(--bg-color)',
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid var(--border-color)`,
        transition: 'all 0.3s ease-in-out',
      }}
    >
      <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
        {/* Logo */}
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{
            flexGrow: { xs: 1, md: 0 },
            fontFamily: 'Inter, sans-serif',
            fontWeight: 800,
            color: 'var(--text-color)',
            textDecoration: 'none',
            fontSize: '1.75rem',
            letterSpacing: '-0.03em',
            background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Shiftify
        </Typography>

        {/* Desktop Navigation - Centered */}
        <Box sx={{ 
          display: { xs: 'none', md: 'flex' }, 
          flexGrow: 1, 
          justifyContent: 'center',
          mx: 4 
        }}>
          {userInfo && renderNavLinks()}
        </Box>

        {/* Right Side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Mobile Menu Button */}
          <IconButton
            edge="start"
            onClick={() => setMobileMenuOpen(true)}
            sx={{ 
              display: { xs: 'flex', md: 'none' },
              color: 'var(--text-color)',
            }}
          >
            <MenuIcon />
          </IconButton>

          {/* User Section */}
          {userInfo ? (
            <>
              {/* Profile Avatar */}
              <IconButton
                onClick={handleProfileMenuOpen}
                sx={{ 
                  p: 0,
                  border: '2px solid var(--border-color)',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                <Avatar
                  alt={userInfo?.fullName || userInfo?.username}
                  src={userInfo?.avatar ? 
                    `${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/${userInfo.avatar}` : 
                    undefined
                  }
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: '#2563eb',
                    fontSize: '0.875rem',
                    fontWeight: 600
                  }}
                >
                  {(userInfo?.fullName || userInfo?.username)?.charAt(0)?.toUpperCase()}
                </Avatar>
              </IconButton>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                component={Link}
                to="/login"
                variant="outlined"
                sx={{
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-color)',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textTransform: 'none',
                  letterSpacing: '-0.01em',
                  borderRadius: '12px',
                  px: 3,
                  py: 1.5,
                  '&:hover': {
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.05)',
                    transform: 'scale(1.02)',
                  },
                }}
              >
                Login
              </Button>
              <Button
                component={Link}
                to="/register"
                variant="contained"
                sx={{
                  backgroundColor: '#2563eb',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '14px',
                  fontWeight: 600,
                  textTransform: 'none',
                  letterSpacing: '-0.01em',
                  borderRadius: '12px',
                  px: 3,
                  py: 1.5,
                  boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
                  '&:hover': {
                    backgroundColor: '#1d4ed8',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    transform: 'scale(1.02)',
                  },
                }}
              >
                Sign Up
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        sx={{
          '& .MuiPaper-root': {
            backgroundColor: 'var(--bg-color)',
            borderColor: 'var(--border-color)',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderRadius: '12px',
            mt: 1,
            minWidth: 180,
          }
        }}
      >
       
        <MenuItem
          onClick={logout}
          sx={{
            color: '#ef4444',
            fontFamily: 'Inter, sans-serif',
            fontSize: '14px',
            fontWeight: 500,
            py: 1.5,
          }}
        >
          <LogOut size={20} style={{ marginRight: '12px' }} />
          Sign Out
        </MenuItem>
      </Menu>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        sx={{
          '& .MuiDrawer-paper': {
            width: 280,
            backgroundColor: 'var(--bg-color)',
            borderLeft: `1px solid var(--border-color)`,
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{
              color: 'var(--text-color)',
              fontFamily: 'Inter, sans-serif',
              fontWeight: 700,
              fontSize: '1.25rem',
              letterSpacing: '-0.02em',
            }}>
              Menu
            </Typography>
            <IconButton onClick={() => setMobileMenuOpen(false)} sx={{ color: 'var(--text-color)' }}>
              <CloseIcon />
            </IconButton>
          </Box>

          {userInfo && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', p: 2, mb: 2, borderRadius: '16px', backgroundColor: 'rgba(37, 99, 235, 0.1)' }}>
                <Avatar
                  alt={userInfo?.fullName || userInfo?.username}
                  src={userInfo?.avatar ?
                    `${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/${userInfo.avatar}` :
                    undefined
                  }
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: '#2563eb',
                    mr: 2
                  }}
                >
                  {(userInfo?.fullName || userInfo?.username)?.charAt(0)?.toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{
                    color: 'var(--text-color)',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: 600,
                    fontSize: '15px',
                    letterSpacing: '-0.01em',
                  }}>
                    {userInfo?.fullName || userInfo?.username}
                  </Typography>
                  <Typography variant="caption" sx={{
                    color: 'var(--text-color)',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    opacity: 0.7
                  }}>
                    {userInfo?.email}
                  </Typography>
                </Box>
              </Box>

              {renderMobileMenuLinks()}

              <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid var(--border-color)` }}>
                <ListItem
                  button
                  onClick={logout}
                  sx={{
                    borderRadius: '12px',
                    mx: 2,
                    color: '#ef4444',
                    '&:hover': {
                      backgroundColor: 'rgba(239, 68, 68, 0.05)',
                    },
                  }}
                >
                  <ListItemIcon sx={{ color: '#ef4444' }}>
                    <LogOut />
                  </ListItemIcon>
                  <ListItemText primary="Sign Out" />
                </ListItem>
              </Box>
            </>
          )}
        </Box>
      </Drawer>
    </AppBar>
  );
}

export default Navbar;
