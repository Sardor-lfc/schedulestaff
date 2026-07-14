import './App.css';
import Navbar from './components/Navbar/Navbar';
import { Route, Routes } from 'react-router-dom';
import Dashboard from './components/Dashboard/Dashboard';
import Shifts from './components/Shifts/Shifts';
import Employees from './components/Employee/Employees';
import ChatPage from './components/Chat/ChatPage';
import Setting from './components/Setting/Setting';
import LoginPage from './components/Authentication/LoginPage';
import RegisterPage from './components/Authentication/RegisterPage';
import ForgotPassword from './components/Authentication/ForgotPassword';
import ResetPassword from './components/Authentication/ResetPassword';
import EditCompany from './components/Company/EditCompany';
import CompanyShow from './components/Company/CompanyShow';
import CompanyForm from './components/Company/CompanyForm';
import NotFound from './components/NotFound';
import ProtectedRoute from './components/Authentication/ProtectedRoute';
import RoleRoute from './components/Authentication/RoleRoute';
import { UserContextProvider, useUserContext } from './UserContext';
import AuthCallback from './components/Authentication/AuthCallback';
import LeavePage from './components/Leave/LeavePage';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Profile from './components/Profile/Profile';
import AIChat from './components/AIChat/AIChat';
import SmsBookingPage from './components/SmsBooking/SmsBookingPage';
import SwapsPage from './components/Swaps/SwapsPage';
import TimeLogPage from './components/TimeLog/TimeLogPage';
import TimesheetsPage from './components/Timesheets/TimesheetsPage';
import BoardPage from './components/Board/BoardPage';
import ShiftApprovalsPage from './components/ShiftApprovals/ShiftApprovalsPage';
import AvailabilityRequestsPage from './components/Availability/AvailabilityRequestsPage';
import HRHub from './components/HR/HRHub';
import AuditLogPage from './components/HR/AuditLogPage';
import CompensationPage from './components/HR/CompensationPage';
import PromotionsPage from './components/HR/PromotionsPage';
import AttendanceAnalyticsPage from './components/HR/AttendanceAnalyticsPage';
import NotificationsPage from './components/HR/NotificationsPage';
import BudgetPage from './components/HR/BudgetPage';
import OnboardingPage from './components/HR/OnboardingPage';
import PerformancePage from './components/HR/PerformancePage';
import { useEffect } from 'react';
import { initializeTheme } from './utils/themeManager';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/reactQuery';

function App() {
  useEffect(() => {
    initializeTheme();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <div className="app-container" style={{
          backgroundColor: 'var(--bg-color)',
          color: 'var(--text-color)',
          minHeight: '100vh'
        }}>
          <UserContextProvider>
            <AppContent />
          </UserContextProvider>
        </div>
      </LocalizationProvider>
    </QueryClientProvider>
  );
}

function AppContent() {
  const context = useUserContext();
  if (!context) return null;

  return (
    <>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/success" element={<AuthCallback />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          {/* open to every signed-in role */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/shifts" element={<Shifts />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/setting" element={<Setting />} />
          <Route path="/leave" element={<LeavePage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/swaps" element={<SwapsPage />} />
          <Route path="/time-clock" element={<TimeLogPage />} />
          <Route path="/board" element={<BoardPage />} />
          {/* everyone gets their own notification feed (mentions, issues) */}
          <Route path="/hr/notifications" element={<NotificationsPage />} />

          {/* company management - managers/admins only */}
          <Route element={<RoleRoute capability="companies.manage" />}>
            <Route path="/companyshow" element={<CompanyShow />} />
            <Route path="/form" element={<CompanyForm />} />
            <Route path="/edit-company/:companyId" element={<EditCompany />} />
          </Route>

          {/* employee management - managers/admins only */}
          <Route element={<RoleRoute capability="employees.manage" />}>
            <Route path="/employee" element={<Employees />} />
          </Route>

          {/* scheduling tools - managers/admins only */}
          <Route element={<RoleRoute capability="schedule.manage" />}>
            <Route path="/sms-booking" element={<SmsBookingPage />} />
          </Route>

          {/* shift sign-off - managers/admins only */}
          <Route element={<RoleRoute capability="shifts.approve" />}>
            <Route path="/shift-approvals" element={<ShiftApprovalsPage />} />
          </Route>

          {/* availability employees texted in, waiting to be scheduled */}
          <Route element={<RoleRoute capability="availability.approve" />}>
            <Route path="/availability" element={<AvailabilityRequestsPage />} />
          </Route>

          {/* timesheets and payroll export - managers/admins only */}
          <Route element={<RoleRoute capability="timesheets.manage" />}>
            <Route path="/timesheets" element={<TimesheetsPage />} />
          </Route>

          {/* HR suite - managers/admins only */}
          <Route element={<RoleRoute capability="hr.access" />}>
            <Route path="/hr" element={<HRHub />} />
            <Route path="/hr/audit" element={<AuditLogPage />} />
            <Route path="/hr/compensation" element={<CompensationPage />} />
            <Route path="/hr/promotions" element={<PromotionsPage />} />
            <Route path="/hr/attendance" element={<AttendanceAnalyticsPage />} />
            <Route path="/hr/budgets" element={<BudgetPage />} />
            <Route path="/hr/onboarding" element={<OnboardingPage />} />
            <Route path="/hr/performance" element={<PerformancePage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>

      <AIChat onLeaveBooked={() => {}} />
    </>
  );
}

export default App;
