import { useState, useEffect } from 'react';
import { Employee } from '../../../types/employee';

interface LeaveData {
  _id: string;
  employeeId: string;
  startDate: Date;
  endDate: Date;
  type: string;
  description: string;
  annualAllowance: number;
  usedDays: number;
  status?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: Date;
  rejectionReason?: string;
}

interface LeaveSummary {
  employeeId: string;
  employeeName: string;
  employeePosition: string;
  employeeEmail: string;
  annualAllowance: number;
  usedDays: number;
  remainingDays: number;
}

export const useLeaveData = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaveData, setLeaveData] = useState<LeaveData[]>([]);
  const [leaveSummary, setLeaveSummary] = useState<LeaveSummary[]>([]);
  const [refreshData, setRefreshData] = useState(false);

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
        credentials: 'include', // Include authentication cookies
      });
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const fetchLeaveData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave`, {
        credentials: 'include', // Include authentication cookies
      });
      const data = await response.json();
      setLeaveData(data);
    } catch (error) {
      console.error('Error fetching leave data:', error);
    }
  };

  const fetchLeaveSummary = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/summary`, {
        credentials: 'include', // Include authentication cookies
      });
      const data = await response.json();
      setLeaveSummary(data);
    } catch (error) {
      console.error('Error fetching leave summary:', error);
    }
  };

  const handleRefreshData = () => {
    setRefreshData(prev => !prev);
  };

  const getRemainingDays = (employeeId: string) => {
    const employeeSummary = leaveSummary.find(summary => summary.employeeId === employeeId);
    return employeeSummary ? employeeSummary.remainingDays : 0;
  };

  const getEmployeeAllowance = (employeeId: string) => {
    const employeeSummary = leaveSummary.find(summary => summary.employeeId === employeeId);
    return employeeSummary ? employeeSummary.annualAllowance : 0;
  };

  const getEmployeeUsedDays = (employeeId: string) => {
    const employeeSummary = leaveSummary.find(summary => summary.employeeId === employeeId);
    return employeeSummary ? employeeSummary.usedDays : 0;
  };

  useEffect(() => {
    fetchEmployees();
    fetchLeaveData();
    fetchLeaveSummary();
  }, [refreshData]);

  return {
    employees,
    leaveData,
    leaveSummary,
    setEmployees,
    setLeaveData,
    setLeaveSummary,
    getRemainingDays,
    getEmployeeAllowance,
    getEmployeeUsedDays,
    handleRefreshData,
    fetchEmployees,
    fetchLeaveData,
    fetchLeaveSummary
  };
};