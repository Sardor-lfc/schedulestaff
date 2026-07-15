import { Navigate, Outlet } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import { AUTH_ROUTES } from './constants';
import { normalizeRole } from '../../utils/permissions';

// employee-only pages. managers and admins get sent to their dashboard.
const EmployeeRoute = () => {
  const context = useUserContext();

  if (!context || !context.userInfo) {
    return <Navigate to={AUTH_ROUTES.LOGIN} replace />;
  }

  if (normalizeRole(context.userInfo.role) !== 'employee') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default EmployeeRoute;
