import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useUserContext } from '../../UserContext';
import { API_URL, apiGet } from '../../utils/api';
import { can, normalizeRole, ROLE_LABELS, Capability } from '../../utils/permissions';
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
  Smartphone,
  ArrowLeftRight,
  Clock,
  MonitorPlay,
  Briefcase,
  ClipboardCheck,
  FileSpreadsheet,
  UserCheck,
  Bell,
  Hand,
  CalendarClock,
  Plane
} from 'lucide-react';

function Navbar() {
  const context = useUserContext();
  const location = useLocation();
  const { pathname } = location;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userInfo = context?.userInfo;

  // bell badge. polls every minute, and on route change so it drops after you read them.
  const { data: unread, refetch: refetchUnread } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: (): Promise<{ count: number }> => apiGet('/notifications/unread-count'),
    enabled: !!userInfo,
    refetchInterval: 60000,
    staleTime: 30 * 1000
  });

  const unreadCount = unread?.count || 0;

  const { data: offers } = useQuery({
    queryKey: ['me', 'offers', 'count'],
    queryFn: async (): Promise<number> => {
      const data = await apiGet('/me/offers');
      return (data.offers || []).length;
    },
    enabled: !!userInfo && normalizeRole(userInfo.role) === 'employee',
    refetchInterval: 60000,
    staleTime: 30 * 1000
  });

  const offerCount = offers || 0;

  useEffect(() => {
    if (userInfo) refetchUnread();
  }, [pathname, userInfo, refetchUnread]);

  const isAuthPage = pathname === '/login' || pathname === '/register';

  // Auth check is already handled by UserContext, no need to duplicate it here

  if (!context) return null;
  const { setUserInfo } = context;

  if (isAuthPage) return null;

  const logout = async () => {
    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        }
      });

      if (response.ok) {
        setUserInfo(null);
      }
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const role = userInfo?.role;
  const isEmployee = normalizeRole(role) === 'employee';

  // a link with a capability only shows if the role has it. the rest show for everyone.
  const allNavLinks: { path: string; icon: any; text: string; capability?: Capability; badge?: number }[] = [
    { path: '/dashboard', icon: LayoutDashboard, text: 'Dashboard' },
    { path: '/shifts', icon: CalendarDays, text: 'Shifts' },
    { path: '/board', icon: MonitorPlay, text: 'Board' },
    { path: '/companyshow', icon: Building2, text: 'Companies', capability: 'companies.manage' },
    { path: '/employee', icon: Users, text: 'Employees', capability: 'employees.manage' },
    { path: '/chat', icon: MessageCircle, text: 'Chat' },
    { path: '/leave', icon: CalendarCheck, text: 'Leave' },
    { path: '/sms-booking', icon: Smartphone, text: 'SMS', capability: 'schedule.manage' },
    { path: '/availability', icon: UserCheck, text: 'Availability', capability: 'availability.approve' },
    { path: '/shift-approvals', icon: ClipboardCheck, text: 'Approvals', capability: 'shifts.approve' },
    { path: '/swaps', icon: ArrowLeftRight, text: 'Swaps' },
    { path: '/time-clock', icon: Clock, text: 'Time Clock' },
    { path: '/timesheets', icon: FileSpreadsheet, text: 'Timesheets', capability: 'timesheets.manage' },
    { path: '/hr', icon: Briefcase, text: 'HR', capability: 'hr.access' },
    { path: '/setting', icon: Settings, text: 'Settings' },
  ];

  // employees don't run the org, so they get their own short nav pointed at the
  // self-service pages instead of the (empty) manager tools.
  const employeeNavLinks = [
    { path: '/me/schedule', icon: CalendarDays, text: 'My Schedule' },
    { path: '/me/team', icon: Users, text: 'Team' },
    { path: '/me/offers', icon: Hand, text: 'Offers', badge: offerCount },
    { path: '/me/clock', icon: Clock, text: 'Time Clock' },
    { path: '/me/timesheet', icon: FileSpreadsheet, text: 'My Timesheet' },
    { path: '/me/availability', icon: CalendarClock, text: 'My Availability' },
    { path: '/me/time-off', icon: Plane, text: 'Time Off' },
    { path: '/setting', icon: Settings, text: 'Settings' },
  ];

  const navLinks = isEmployee
    ? employeeNavLinks
    : allNavLinks.filter((link) => !link.capability || can(role, link.capability));

  const isActiveLink = (path: string) => pathname.includes(path);

  return (
    <>
      {/* Main Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm font-['Inter']">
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
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.text}</span>
                    {!!link.badge && (
                      <span className="min-w-[20px] h-5 px-1.5 flex items-center justify-center text-[11px] font-bold text-white bg-red-500 rounded-full">
                        {link.badge > 9 ? '9+' : link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Right Side - User Section */}
            <div className="flex items-center gap-3">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
              >
                <MenuIcon className="w-7 h-7" />
              </button>

              {/* User Section */}
              {userInfo ? (
                <div className="flex items-center gap-3">
                  {/* notification bell with unread badge */}
                  <Link
                    to="/hr/notifications"
                    className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
                    title="Notifications"
                  >
                    <Bell className="w-6 h-6" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-red-500 rounded-full">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>
                  <div className="hidden md:flex flex-col items-end leading-tight">
                    <span className="text-base font-semibold text-gray-900 dark:text-white">
                      {userInfo?.fullName || userInfo?.username}
                    </span>
                    <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      {ROLE_LABELS[normalizeRole(role)]}
                    </span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all border border-red-200 dark:border-red-800 hover:border-red-300 dark:hover:border-red-600"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Log Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="px-5 py-2.5 text-base font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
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
          <div className="fixed inset-y-0 right-0 w-80 max-w-[85vw] bg-white dark:bg-gray-800 shadow-2xl z-50 lg:hidden animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Menu</h2>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2.5 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </div>

            {userInfo && (
              <>
                {/* User Info */}
                <div className="p-5 bg-gradient-to-br from-blue-50 to-gray-50 dark:from-blue-900/20 dark:to-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
                      {(userInfo?.fullName || userInfo?.username)?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-900 dark:text-white">
                        {userInfo?.fullName || userInfo?.username}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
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
                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shadow-sm'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="flex-1">{link.text}</span>
                        {!!link.badge && (
                          <span className="min-w-[20px] h-5 px-1.5 flex items-center justify-center text-[11px] font-bold text-white bg-red-500 rounded-full">
                            {link.badge > 9 ? '9+' : link.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>

                {/* Logout Button */}
                <div className="  p-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-xl transition-all"
                  >
                    <LogOut className="w-5 h-5" />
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
