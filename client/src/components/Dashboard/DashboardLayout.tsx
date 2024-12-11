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
      <aside className="w-64  shadow-md">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-blue-500">Shift Manager</h1>
        </div>

        <nav className="mt-10">
          <ul>
            <li>
              <button
                onClick={() => handleTabChange('Dashboard')}
                className={`flex items-center p-3 text-gray-700 hover:bg-blue-100 hover:text-blue-600 w-full ${
                  activeTab === 'Dashboard' ? 'bg-blue-100 text-blue-600' : ''
                }`}
              >
                <Dashboard className="mr-3" />
                Dashboard
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Employees')}
                className={`flex items-center p-3 text-gray-700 hover:bg-blue-100 hover:text-blue-600 w-full ${
                  activeTab === 'Employees' ? 'bg-blue-100 text-blue-600' : ''
                }`}
              >
                <People className="mr-3" />
                Employees
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Companies')}
                className={`flex items-center p-3 text-gray-700 hover:bg-blue-100 hover:text-blue-600 w-full ${
                  activeTab === 'Companies' ? 'bg-blue-100 text-blue-600' : ''
                }`}
              >
                <Business className="mr-3" />
                Companies
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Shifts')}
                className={`flex items-center p-3 text-gray-700 hover:bg-blue-100 hover:text-blue-600 w-full ${
                  activeTab === 'Shifts' ? 'bg-blue-100 text-blue-600' : ''
                }`}
              >
                <CalendarToday className="mr-3" />
                Shifts
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Analytics')}
                className={`flex items-center p-3 text-gray-700 hover:bg-blue-100 hover:text-blue-600 w-full ${
                  activeTab === 'Analytics' ? 'bg-blue-100 text-blue-600' : ''
                }`}
              >
                <Analytics className="mr-3" />
                Analytics
              </button>
            </li>
            <li>
              <button
                onClick={() => handleTabChange('Settings')}
                className={`flex items-center p-3 text-gray-700 hover:bg-blue-100 hover:text-blue-600 w-full ${
                  activeTab === 'Settings' ? 'bg-blue-100 text-blue-600' : ''
                }`}
              >
                <Settings className="mr-3" />
                Settings
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm p-4">
          <h2 className="text-2xl font-semibold">{activeTab}</h2>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
