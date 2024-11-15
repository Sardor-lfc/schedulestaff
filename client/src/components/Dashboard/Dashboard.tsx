import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import DashboardPage from './DashboradPage';
import EmployeesPage from './EmployeesPage';
import ShiftsPage from './ShiftsPage';
import CompaniesPage from './CompaniesPage';
import AnalyticsPage from './AnalyticsPage';
import SettingsPage from './SettingsPage';

export default function Dashboard() {
  const [activePage, setActivePage] = useState<string>('Dashboard');

  const renderPage = () => {
    switch (activePage.toLowerCase()) {
      case 'dashboard':
        return <DashboardPage />;
      case 'employees':
        return <EmployeesPage />;
      case 'companies':
        return <CompaniesPage />;
      case 'shifts':
        return <ShiftsPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <DashboardLayout 
        setActivePage={setActivePage} 
        activePage={activePage}
      >
        <div className="p-6">
          {renderPage()}
        </div>
      </DashboardLayout>
    </div>
  );
}
