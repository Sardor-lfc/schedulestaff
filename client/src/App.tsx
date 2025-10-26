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
import { UserContextProvider, useUserContext } from './UserContext';
import AuthCallback from './components/Authentication/AuthCallback';
import LeavePage from './components/Leave/LeavePage';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Profile from './components/Profile/Profile';
import AIChat from './components/AIChat/AIChat';
import { useEffect, useState } from 'react';
import { initializeTheme } from './utils/themeManager';
import { DataCacheProvider } from './contexts/DataCacheContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/reactQuery';

function App() {
  const [, setThemeState] = useState({
    theme: 'light',
    textColor: '#EEEEEE',
    bgColor: '#1A1A1D',
    borderColor: '#536493'
  });

  useEffect(() => {
    // Migrate old theme values if they don't match the new standards
    const currentBgColor = localStorage.getItem('bgColor');
    const currentTheme = localStorage.getItem('theme');

    // If user had old dark mode background color, update to new one
    if (currentTheme === 'dark' && currentBgColor === '#1e293b') {
      localStorage.setItem('bgColor', '#111827');
      localStorage.setItem('textColor', '#ffffff');
      localStorage.setItem('borderColor', '#374151');
    }
    // If user had old light mode text color, update to new one
    if (currentTheme === 'light' && currentBgColor === '#ffffff') {
      const currentTextColor = localStorage.getItem('textColor');
      if (currentTextColor === '#1e293b') {
        localStorage.setItem('textColor', '#000000');
        localStorage.setItem('borderColor', '#E5E7EB');
      }
    }

    // Initialize theme from localStorage or defaults
    const themeData = initializeTheme();
    setThemeState(themeData);

    // Listen for storage events to sync changes across tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'theme' || e.key === 'textColor' ||
          e.key === 'bgColor' || e.key === 'borderColor') {
        const updatedTheme = initializeTheme();
        setThemeState(updatedTheme);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <DataCacheProvider>
          <div className="app-container" style={{
            backgroundColor: 'var(--bg-color)',
            color: 'var(--text-color)',
            minHeight: '100vh'
          }}>
            <UserContextProvider>
              <AppContent />
            </UserContextProvider>
          </div>
        </DataCacheProvider>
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
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/shifts" element={<Shifts />} />
          <Route path="/companyshow" element={<CompanyShow theme={''} />} />
          <Route path="/form" element={<CompanyForm />} />
          <Route path="/employee" element={<Employees />} />
          <Route path="/edit-company/:companyId" element={<EditCompany />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/setting" element={<Setting />} />
          <Route path="/leave" element={<LeavePage />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Catch-all route for undefined paths */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      
      {/* AIChat component inside the context where it can access authentication */}
      <AIChat onLeaveBooked={() => {
        console.log('Leave booked successfully');
      }} />
    </>
  );
}

export default App;
