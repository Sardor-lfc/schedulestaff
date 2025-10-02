import React, { useState, Suspense, lazy } from 'react';
import DashboardLayout from './DashboardLayout';
import LoadingSpinner from './LoadingSpinner';



// Lazy load all dashboard pages
const DashboardPage = lazy(() => import('./DashboradPage'));
const EmployeesPage = lazy(() => import('./EmployeesPage'));
const ShiftsPage = lazy(() => import('./ShiftsPage'));
const CompaniesPage = lazy(() => import('./CompaniesPage'));
const AnalyticsPage = lazy(() => import('./AnalyticsPage'));
const ReportsPage = lazy(() => import('./ReportsPage'));

// Type for page component (inferred from React.lazy)
type LazyPageComponent = React.LazyExoticComponent<React.ComponentType<any>>;

export default function Dashboard() {
  const [activePage, setActivePage] = useState<string>('Dashboard');

  const renderPage = (): JSX.Element => {
    let PageComponent: LazyPageComponent;

    switch (activePage.toLowerCase()) {
      case 'dashboard':
        PageComponent = DashboardPage;
        break;
      case 'employees':
        PageComponent = EmployeesPage;
        break;
      case 'companies':
        PageComponent = CompaniesPage;
        break;
      case 'shifts':
        PageComponent = ShiftsPage;
        break;
      case 'analytics':
        PageComponent = AnalyticsPage;
        break;
      case 'settings':
        PageComponent = ReportsPage;
        break;
      default:
        PageComponent = DashboardPage;
    }

    return (
      <Suspense fallback={<LoadingSpinner />}>
        <PageComponent />
      </Suspense>
    );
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
