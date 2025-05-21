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
    <div className="flex h-screen bg-white font-['Poppins']">
      {/* Sidebar */}
      <aside className="w-72 border-r border-gray-100 bg-white shadow-lg">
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
                      : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                  }`}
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
      <div className="flex-1 flex flex-col bg-gray-50">
        <header className="p-6 bg-white border-b border-gray-100 shadow-sm">
          <h2 className="text-3xl font-bold text-gray-800 font-['Montserrat']">{activeTab}</h2>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
