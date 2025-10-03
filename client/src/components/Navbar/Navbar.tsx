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
  User,
  ChevronDown
} from 'lucide-react';

function Navbar() {
  const context = useUserContext();
  const location = useLocation();
  const { pathname } = location;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const isAuthPage = pathname === '/login' || pathname === '/register';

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
      setProfileMenuOpen(false);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const navLinks = [
    { path: '/dashboard', icon: LayoutDashboard, text: 'Dashboard' },
    { path: '/shifts', icon: CalendarDays, text: 'Shifts' },
    { path: '/companyshow', icon: Building2, text: 'Companies' },
    { path: '/employee', icon: Users, text: 'Employees' },
    { path: '/chat', icon: MessageCircle, text: 'Chat' },
    { path: '/leave', icon: CalendarCheck, text: 'Leave' },
    { path: '/setting', icon: Settings, text: 'Settings' },
  ];

  const isActiveLink = (path: string) => pathname.includes(path);

  return (
    <>
      {/* Main Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-slate-200 shadow-sm font-['Inter']">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo - Left */}
            <Link
              to="/"
              className="flex items-center space-x-3 group"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center shadow-md group-hover:shadow-lg transition-all group-hover:scale-105">
                <span className="text-white font-bold text-2xl">S</span>
              </div>
              <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent tracking-tight">
                Shiftify
              </span>
            </Link>

            {/* Desktop Navigation - Center */}
            <div className="hidden lg:flex items-center space-x-2 flex-1 justify-center mx-8">
              {userInfo && navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-base font-semibold transition-all duration-200 ${
                      isActiveLink(link.path)
                        ? 'bg-blue-50 text-blue-600 shadow-sm'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.text}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right Side - User Section */}
            <div className="flex items-center gap-3">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
              >
                <MenuIcon className="w-7 h-7" />
              </button>

              {/* User Section */}
              {userInfo ? (
                <div className="flex items-center gap-3">
                  <span className="text-base font-semibold text-slate-900 hidden md:block">
                    {userInfo?.fullName || userInfo?.username}
                  </span>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all border border-red-200 hover:border-red-300"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Log Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="px-5 py-2.5 text-base font-semibold text-slate-700 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-all"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-6 py-2.5 text-base font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-all shadow-sm hover:shadow-md hover:scale-105"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-2xl z-50 lg:hidden animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">Menu</h2>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            {userInfo && (
              <>
                {/* User Info */}
                <div className="p-5 bg-gradient-to-br from-blue-50 to-slate-50 border-b border-slate-200">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
                      {(userInfo?.fullName || userInfo?.username)?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900">
                        {userInfo?.fullName || userInfo?.username}
                      </p>
                      <p className="text-sm text-slate-600 mt-0.5">
                        {userInfo?.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mobile Navigation Links */}
                <div className="p-4 space-y-2 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-5 py-3.5 rounded-xl text-base font-semibold transition-all ${
                          isActiveLink(link.path)
                            ? 'bg-blue-50 text-blue-600 shadow-sm'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{link.text}</span>
                      </Link>
                    );
                  })}
                </div>

                {/* Logout Button */}
                <div className="  p-4 border-t border-slate-200">
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="  flex items-center justify-center gap-2    text-base font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all"
                  >
                    <LogOut className="w-10 h-3" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

export default Navbar;
