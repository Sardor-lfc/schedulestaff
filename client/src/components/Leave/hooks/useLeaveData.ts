import { useEmployees } from '../../../hooks/useEmployeesQuery';
import { useLeaveRequests, useLeaveSummary } from '../queries';

// Everything the leave dashboard needs. Three caches, only the stale ones refetch.
export const useLeaveData = () => {
  const employeesQuery = useEmployees();
  const leaveQuery = useLeaveRequests();
  const summaryQuery = useLeaveSummary();

  const leaveSummary = summaryQuery.data || [];

  const rowFor = (employeeId: string) => leaveSummary.find((s) => s.employeeId === employeeId);

  return {
    employees: employeesQuery.data || [],
    leaveData: leaveQuery.data || [],
    leaveSummary,

    // true on the first visit only, after that the cache is already showing
    loading: employeesQuery.isPending || leaveQuery.isPending || summaryQuery.isPending,

    getRemainingDays: (employeeId: string) => rowFor(employeeId)?.remainingDays ?? 0,
    getEmployeeAllowance: (employeeId: string) => rowFor(employeeId)?.annualAllowance ?? 0,
    getEmployeeUsedDays: (employeeId: string) => rowFor(employeeId)?.usedDays ?? 0
  };
};
