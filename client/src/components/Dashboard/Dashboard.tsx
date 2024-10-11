import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import DashboardPage from './DashboradPage'; // Corrected spelling
import EmployeesPage from './EmployeesPage';
import ReportsPage from './ReportsPage';
import ShiftsPage from './ShiftsPage';
import CompaniesPage from './CompaniesPage';

export default function Dashboard() {
  const [activePage, setActivePage] = useState('Dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'Dashboard':
        return <DashboardPage />;
      case 'Employees':
        return <EmployeesPage  />;
            case 'Companies':
        return <CompaniesPage />;
      case 'Shifts':
        return <ShiftsPage />;
      case 'Reports':
        return <ReportsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <DashboardLayout setActivePage={setActivePage}>
      {renderPage()}
    </DashboardLayout>
  );
}
