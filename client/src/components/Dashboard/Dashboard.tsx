import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import DashboardPage from './DashboradPage';
import EmployeesPage from './EmployeesPage';
import ShiftsPage from './ShiftsPage';
import CompaniesPage from './CompaniesPage';
import AnalyticsPage from './AnalyticsPage';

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
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <DashboardLayout 
        setActivePage={setActivePage} 
        activePage={activePage}
      >
        <div>
          {renderPage()}
        </div>
      </DashboardLayout>
    </div>
  );
}
