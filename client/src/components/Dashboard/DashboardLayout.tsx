import { Dashboard, People, Business, CalendarToday, Analytics, Settings, Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import { useState, useEffect } from 'react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  setActivePage: (page: string) => void;
  activePage: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, setActivePage, activePage }) => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Set initial value
    handleResize();
    
    // Add event listener
    window.addEventListener('resize', handleResize);
    
    // Clean up
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setActivePage(tab);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen font-['Poppins']" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      {/* Mobile sidebar toggle */}
      <div className="md:hidden flex items-center p-4 z-20">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-md hover:bg-gray-100 focus:outline-none"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
        <h2 className="ml-4 text-xl font-bold font-['Montserrat']" style={{ color: 'var(--text-color)' }}>{activeTab}</h2>
      </div>

      {/* Sidebar */}
      <aside 
        className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} 
                   fixed md:relative md:w-72 md:min-h-screen shadow-lg transition-transform duration-300 ease-in-out z-10 h-full overflow-y-auto`}
        style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}
      >
        <div className="p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-['Montserrat']">
            Shift Manager
          </h1>
        </div>

        <nav className="mt-8">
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
      <div className="flex-1 flex flex-col md:ml-0 mt-0 md:mt-0" style={{ backgroundColor: 'var(--bg-color)' }}>
        {/* Desktop header */}
        <header className="hidden md:block p-6 shadow-sm" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)', borderBottomWidth: '1px' }}>
          <h2 className="text-3xl font-bold font-['Montserrat']" style={{ color: 'var(--text-color)' }}>{activeTab}</h2>
        </header>

        {/* Background overlay for mobile */}
        {sidebarOpen && isMobile && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-0"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="flex-1 p-4 md:p-8 overflow-y-auto mt-2 md:mt-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
