import { Dashboard, People, Business, CalendarToday, Analytics, Settings } from '@mui/icons-material';
import { useState } from 'react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  setActivePage: (page: string) => void;
  activePage: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, setActivePage, activePage }) => {
  const [activeTab, setActiveTab] = useState('Dashboard');

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setActivePage(tab);
  };

  return (
    <div className="flex h-screen" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      {/* Sidebar */}
      <aside className="w-72 border-r" style={{ borderColor: 'var(--border-color)' }}>
        <div className="p-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            Shift Manager
          </h1>
        </div>

        <nav className="mt-10">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => handleTabChange('Dashboard')}
                className={`flex items-center p-4 text-lg w-full transition-all duration-200 ${
                  activeTab === 'Dashboard' 
                    ? 'bg-blue-500/10 text-blue-500 border-r-4 border-blue-500' 
                    : 'hover:bg-blue-500/5'
                }`}
                style={{ color: activeTab === 'Dashboard' ? 'var(--text-color)' : undefined }}
              >
                <Dashboard className="mr-4" />
                Dashboard
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Employees')}
                className={`flex items-center p-4 text-lg w-full transition-all duration-200 ${
                  activeTab === 'Employees' 
                    ? 'bg-blue-500/10 text-blue-500 border-r-4 border-blue-500' 
                    : 'hover:bg-blue-500/5'
                }`}
                style={{ color: activeTab === 'Employees' ? 'var(--text-color)' : undefined }}
              >
                <People className="mr-4" />
                Employees
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Companies')}
                className={`flex items-center p-4 text-lg w-full transition-all duration-200 ${
                  activeTab === 'Companies' 
                    ? 'bg-blue-500/10 text-blue-500 border-r-4 border-blue-500' 
                    : 'hover:bg-blue-500/5'
                }`}
                style={{ color: activeTab === 'Companies' ? 'var(--text-color)' : undefined }}
              >
                <Business className="mr-4" />
                Companies
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Shifts')}
                className={`flex items-center p-4 text-lg w-full transition-all duration-200 ${
                  activeTab === 'Shifts' 
                    ? 'bg-blue-500/10 text-blue-500 border-r-4 border-blue-500' 
                    : 'hover:bg-blue-500/5'
                }`}
                style={{ color: activeTab === 'Shifts' ? 'var(--text-color)' : undefined }}
              >
                <CalendarToday className="mr-4" />
                Shifts
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Analytics')}
                className={`flex items-center p-4 text-lg w-full transition-all duration-200 ${
                  activeTab === 'Analytics' 
                    ? 'bg-blue-500/10 text-blue-500 border-r-4 border-blue-500' 
                    : 'hover:bg-blue-500/5'
                }`}
                style={{ color: activeTab === 'Analytics' ? 'var(--text-color)' : undefined }}
              >
                <Analytics className="mr-4" />
                Analytics
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Settings')}
                className={`flex items-center p-4 text-lg w-full transition-all duration-200 ${
                  activeTab === 'Settings' 
                    ? 'bg-blue-500/10 text-blue-500 border-r-4 border-blue-500' 
                    : 'hover:bg-blue-500/5'
                }`}
                style={{ color: activeTab === 'Settings' ? 'var(--text-color)' : undefined }}
              >
                <Settings className="mr-4" />
                Settings
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="p-6 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <h2 className="text-3xl font-bold">{activeTab}</h2>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
