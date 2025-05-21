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
    <div className="flex h-screen font-['Poppins']" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      {/* Sidebar */}
      <aside className="w-72 shadow-lg" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}>
        <div className="p-8">
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-['Montserrat']">
            Shift Manager
          </h1>
        </div>

        <nav className="mt-10">
          <ul className="space-y-2">
            {[
              { name: 'Dashboard', icon: <Dashboard /> },
              { name: 'Employees', icon: <People /> },
              { name: 'Companies', icon: <Business /> },
              { name: 'Shifts', icon: <CalendarToday /> },
              { name: 'Analytics', icon: <Analytics /> },
              { name: 'Settings', icon: <Settings /> }
            ].map((item) => (
              <li key={item.name}>
                <button
                  onClick={() => handleTabChange(item.name)}
                  className={`flex items-center p-4 text-lg w-full transition-all duration-300 ${
                    activeTab === item.name 
                      ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600 font-semibold' 
                      : 'hover:bg-gray-50 hover:text-blue-600'
                  }`}
                  style={{ 
                    color: activeTab === item.name ? 'var(--text-color)' : 'var(--text-color)',
                    borderColor: 'var(--border-color)'
                  }}
                >
                  <span className="mr-4">{item.icon}</span>
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col" style={{ backgroundColor: 'var(--bg-color)' }}>
        <header className="p-6 shadow-sm" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)', borderBottomWidth: '1px' }}>
          <h2 className="text-3xl font-bold font-['Montserrat']" style={{ color: 'var(--text-color)' }}>{activeTab}</h2>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
