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
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setActivePage(tab);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: <Dashboard />, gradient: 'from-blue-500 to-blue-600' },
    { name: 'Employees', icon: <People />, gradient: 'from-emerald-500 to-teal-600' },
    { name: 'Companies', icon: <Business />, gradient: 'from-purple-500 to-purple-600' },
    { name: 'Shifts', icon: <CalendarToday />, gradient: 'from-orange-500 to-amber-600' },
    { name: 'Analytics', icon: <Analytics />, gradient: 'from-pink-500 to-rose-600' },
    { name: 'Settings', icon: <Settings />, gradient: 'from-slate-500 to-slate-600' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-40 -left-20 w-60 h-60 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="flex flex-col md:flex-row h-screen relative">
        {/* Mobile Header */}
        <div className="md:hidden bg-white/80 backdrop-blur-xl border-b border-white/50 flex items-center justify-between p-4 z-20 shadow-lg">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl hover:bg-blue-50 focus:outline-none transition-colors duration-200"
          >
            {sidebarOpen ? <CloseIcon className="text-slate-700" /> : <MenuIcon className="text-slate-700" />}
          </button>
          <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
            {activeTab}
          </h2>
          <div className="w-10"></div>
        </div>

        {/* Sidebar */}
        <aside 
          className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} 
                     fixed md:relative w-80 h-full bg-white/80 backdrop-blur-xl border-r border-white/50 shadow-2xl transition-transform duration-300 ease-in-out z-10 overflow-y-auto`}
        >
          {/* Sidebar Header */}
          <div className="p-8 border-b border-white/50 bg-gradient-to-r from-blue-600 to-indigo-600">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-white/20 rounded-xl">
                <Dashboard className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Shift Manager</h1>
                <p className="text-blue-100 text-sm">Professional Dashboard</p>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="p-6">
            <div className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleTabChange(item.name)}
                  className={`w-full flex items-center space-x-4 p-4 rounded-xl transition-all duration-300 ${
                    activeTab === item.name 
                      ? 'bg-gradient-to-r from-blue-50 to-indigo-100 border-2 border-blue-200 shadow-lg' 
                      : 'hover:bg-white/60 hover:shadow-md'
                  }`}
                >
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${item.gradient} shadow-md`}>
                    <span className="text-white">{item.icon}</span>
                  </div>
                  <span className={`text-lg font-semibold ${
                    activeTab === item.name ? 'text-blue-700' : 'text-slate-700'
                  }`}>
                    {item.name}
                  </span>
                </button>
              ))}
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Desktop Header */}
          <header className="hidden md:block bg-white/80 backdrop-blur-xl border-b border-white/50 p-6 shadow-sm">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${
                menuItems.find(item => item.name === activeTab)?.gradient || 'from-blue-500 to-blue-600'
              } shadow-lg`}>
                <span className="text-white">
                  {menuItems.find(item => item.name === activeTab)?.icon}
                </span>
              </div>
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {activeTab}
                </h2>
                <p className="text-slate-600 mt-1">Manage your business operations</p>
              </div>
            </div>
          </header>

          {/* Background Overlay for Mobile */}
          {sidebarOpen && isMobile && (
            <div 
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-0"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Main Content Area */}
          <main className="flex-1 p-4 md:p-8 overflow-y-auto">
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
