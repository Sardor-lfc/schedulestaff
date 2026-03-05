import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import { AUTH_ROUTES } from './constants';

// redirects to login if not authenticated, otherwise renders child routes
const ProtectedRoute = () => {
  const context = useUserContext();

  if (!context || !context.userInfo) {
    return <Navigate to={AUTH_ROUTES.LOGIN} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
