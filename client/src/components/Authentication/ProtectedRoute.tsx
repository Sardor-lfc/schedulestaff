// src/components/ProtectedRoute.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useUserContext } from '../../UserContext';

const ProtectedRoute = () => {
  const context = useUserContext();
  
  // If no context or no userInfo, redirect to login
  if (!context || !context.userInfo) {
    return <Navigate to="/login" replace />;
  }

  // If user is authenticated, render the child routes
  return <Outlet />;
};

export default ProtectedRoute;
