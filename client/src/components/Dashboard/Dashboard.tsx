import React, { Suspense, lazy } from 'react';
import DashboardLayout from './DashboardLayout';
import LoadingSpinner from './LoadingSpinner';

// Lazy load dashboard page
const DashboardPage = lazy(() => import('./DashboardPage'));

export default function Dashboard() {
  return (
    <DashboardLayout>
      <Suspense fallback={<LoadingSpinner />}>
        <DashboardPage />
      </Suspense>
    </DashboardLayout>
  );
}
