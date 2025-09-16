import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import DashboardPage from './DashboradPage';
import EmployeesPage from './EmployeesPage';
import ShiftsPage from './ShiftsPage';
import CompaniesPage from './CompaniesPage';
import AnalyticsPage from './AnalyticsPage';
import ReportsPage from './ReportsPage';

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
        return <ReportsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <DashboardLayout
      setActivePage={setActivePage}
      activePage={activePage}
    >
      {renderPage()}
    </DashboardLayout>
  );
}
