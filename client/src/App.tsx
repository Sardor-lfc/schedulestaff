import './App.css';
import Navbar from './components/Navbar/Navbar';
import { Route, Routes } from 'react-router-dom';
import Dashboard from './components/Dashboard/Dashboard';
import Shifts from './components/Shifts/Shifts';
import Employees from './components/Employee/Employees';
import Chat from './components/Chat/Chat';
import Setting from './components/Setting/Setting';
import LoginPage from './components/Authentication/LoginPage';
import RegisterPage from './components/Authentication/RegisterPage';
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
import { useEffect, useState, useCallback } from 'react';
import { initializeTheme } from './utils/themeManager';

interface CommandLog {
  from: string;
  action: any;
  message: string;
  timestamp: string;
}

function App() {
  useEffect(() => {
    initializeTheme();
  }, []);
  
  const [log, setLog] = useState<CommandLog[]>([]);
  const [wsStatus, setWsStatus] = useState<'connected' | 'disconnected' | 'error'>('disconnected');

  const connectWebSocket = useCallback(() => {
    const ws = new WebSocket(process.env.REACT_APP_WS_URL || "ws://localhost:4000");

    ws.onopen = () => {
      console.log('WebSocket connected');
      setWsStatus('connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setLog(prev => [...prev, {
        ...data,
        timestamp: new Date().toISOString()
      }]);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsStatus('error');
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setWsStatus('disconnected');
      // Attempt to reconnect after 5 seconds
      setTimeout(connectWebSocket, 5000);
    };

    return ws;
  }, []);

  useEffect(() => {
    const ws = connectWebSocket();
    return () => {
      ws.close();
    };
  }, [connectWebSocket]);

  const handleLeaveBooked = () => {
    // Implement leave booking confirmation
    console.log('Leave booked successfully');
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="dark:bg-gray-800 min-h-screen">
        <UserContextProvider>
          <AppContent />
        </UserContextProvider>
        <AIChat onLeaveBooked={handleLeaveBooked} />
        
        {/* Command Log Panel */}
        <div className="fixed bottom-4 left-4 w-96 bg-white dark:bg-gray-700 rounded-lg shadow-lg p-4 max-h-[300px] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold dark:text-white">SMS Commands</h2>
            <span className={`px-2 py-1 rounded-full text-xs ${
              wsStatus === 'connected' ? 'bg-green-100 text-green-800' :
              wsStatus === 'error' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {wsStatus}
            </span>
          </div>
          
          {log.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-sm">No commands received yet</p>
          ) : (
            <ul className="space-y-3">
              {log.map((entry, idx) => (
                <li key={idx} className="bg-gray-50 dark:bg-gray-600 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-medium dark:text-white">From: {entry.from}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{entry.message}</p>
                  <div className="text-xs bg-gray-100 dark:bg-gray-700 p-2 rounded">
                    <pre className="whitespace-pre-wrap break-words dark:text-gray-300">
                      {JSON.stringify(entry.action, null, 2)}
                    </pre>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </LocalizationProvider>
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
        <Route path="/auth/success" element={<AuthCallback />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/shifts" element={<Shifts />} />
          <Route path="/companyshow" element={<CompanyShow theme={''} />} />
          <Route path="/form" element={<CompanyForm />} />
          <Route path="/employee" element={<Employees />} />
          <Route path="/edit/:id" element={<EditCompany />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/setting" element={<Setting />} />
          <Route path="/leave" element={<LeavePage />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Catch-all route for undefined paths */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
