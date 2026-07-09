import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import { AUTH_ROUTES } from './constants';
import { can, Capability } from '../../utils/permissions';

// guards pages that need a capability. not logged in -> login,
// no permission -> dashboard. the server checks this too.
interface RoleRouteProps {
  capability: Capability;
}

const RoleRoute = ({ capability }: RoleRouteProps) => {
  const context = useUserContext();

  if (!context || !context.userInfo) {
    return <Navigate to={AUTH_ROUTES.LOGIN} replace />;
  }

  if (!can(context.userInfo.role, capability)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default RoleRoute;
