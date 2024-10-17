// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useUserContext } from '../../UserContext';

const ProtectedRoute = () => {
  const { userInfo } = useUserContext();

  // If userInfo is null, the user is not authenticated, so redirect to login
  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  // If user is authenticated, render the requested route
  return <Outlet />;
};

export default ProtectedRoute;
