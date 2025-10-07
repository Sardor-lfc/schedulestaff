import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  BarChart3,
  Menu,
  X,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface DashboardLayoutProps {
  children: React.ReactNode;
  setActivePage: (page: string) => void;
  activePage: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, setActivePage, activePage }) => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update activeTab based on current route
  useEffect(() => {
    const path = location.pathname;
    if (path === '/dashboard' || path === '/') {
      setActiveTab('Dashboard');
    } else if (path === '/employee') {
      setActiveTab('Employees');
    } else if (path === '/companyshow') {
      setActiveTab('Companies');
    } else if (path === '/shifts') {
      setActiveTab('Shifts');
    }
  }, [location.pathname]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setActivePage(tab);
    if (isMobile) {
      setSidebarOpen(false);
    }

    // Navigate to actual routes
    switch(tab) {
      case 'Dashboard':
        navigate('/dashboard');
        break;
      case 'Employees':
        navigate('/employee');
        break;
      case 'Companies':
        navigate('/companyshow');
        break;
      case 'Shifts':
        navigate('/shifts');
        break;
      case 'Analytics':
        // Keep analytics as internal state for now since no route exists
        break;
      default:
        navigate('/dashboard');
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, description: 'Overview & metrics' },
    { name: 'Employees', icon: Users, description: 'Staff management' },
    { name: 'Companies', icon: Building2, description: 'Client organizations' },
    { name: 'Shifts', icon: Calendar, description: 'Schedule management' },
    { name: 'Analytics', icon: BarChart3, description: 'Reports & insights' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-16">
      <div className="flex h-screen">
        {/* Mobile Header */}
        <div className="md:hidden fixed top-16 left-0 right-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-30 shadow-sm">
          <div className="flex items-center justify-between p-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none transition-colors duration-200"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>
              {activeTab}
            </h2>
            <div className="w-10"></div>
          </div>
        </div>

        {/* Sidebar */}
        <aside
          className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
                     fixed md:relative w-72 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
                     shadow-xl md:shadow-none transition-transform duration-300 ease-in-out z-20 flex flex-col`}
        >

          {/* Navigation Menu */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.name;

                return (
                  <button
                    key={item.name}
                    onClick={() => handleTabChange(item.name)}
                    className={`w-full flex items-center space-x-3 px-3 py-3 rounded-xl text-left transition-all duration-200 group ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    <div className={`p-2 rounded-lg transition-colors duration-200 ${
                      isActive
                        ? 'bg-blue-100 dark:bg-blue-800/30 text-blue-600 dark:text-blue-400'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 group-hover:bg-gray-200 dark:group-hover:bg-gray-600'
                    }`}>
                      <IconComponent size={22} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`font-semibold text-base ${
                        isActive ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'
                      }`} style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.01em' }}>
                        {item.name}
                      </div>
                      <div className={`text-sm mt-0.5 ${
                        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                      }`} style={{ fontFamily: 'Inter, sans-serif' }}>
                        {item.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </nav>

        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Desktop Header */}
          <header className="hidden md:block bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="px-6 py-4">
              <div className="flex items-center space-x-4">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                  {(() => {
                    const IconComponent = menuItems.find(item => item.name === activeTab)?.icon || LayoutDashboard;
                    return <IconComponent size={20} className="text-blue-600 dark:text-blue-400" />;
                  })()}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-white" style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '-0.02em' }}>
                    {activeTab}
                  </h2>
                  <p className="text-base text-gray-500 dark:text-gray-400 mt-1" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {menuItems.find(item => item.name === activeTab)?.description}
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* Background Overlay for Mobile */}
          {sidebarOpen && isMobile && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-10"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Main Content Area */}
          <main className="flex-1 p-4 md:p-6 overflow-y-auto bg-gray-50 dark:bg-gray-900 mt-32 md:mt-0">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
