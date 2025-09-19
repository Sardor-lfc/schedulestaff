import React, { useState } from 'react';
import { Employee } from '../../../../types/employee';
import LeaveStatsCards from './LeaveStatsCards';
import LeaveControls from './LeaveControls';
import EmployeeLeaveCard from './EmployeeLeaveCard';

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

interface LeaveDashboardProps {
  employees: Employee[];
  leaveData: LeaveData[];
  getRemainingDays: (employeeId: string) => number;
  getEmployeeAllowance: (employeeId: string) => number;
  getEmployeeUsedDays: (employeeId: string) => number;
  onDeleteLeave: (leaveId: string) => void;
  onOpenAddModal: () => void;
  onOpenAllowanceModal: () => void;
}

const LeaveDashboard: React.FC<LeaveDashboardProps> = ({
  employees,
  leaveData,
  getRemainingDays,
  getEmployeeAllowance,
  getEmployeeUsedDays,
  onDeleteLeave,
  onOpenAddModal,
  onOpenAllowanceModal
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');

  const handlePreviousMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + 1);
      return newDate;
    });
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('leave-content');
    if (!element) return;
    console.log('PDF download functionality not implemented yet');
  };

  return (
    <>
      <LeaveStatsCards employees={employees} leaveData={leaveData} />

      <LeaveControls
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        currentDate={currentDate}
        onPreviousMonth={handlePreviousMonth}
        onNextMonth={handleNextMonth}
        onOpenAddModal={onOpenAddModal}
        onOpenAllowanceModal={onOpenAllowanceModal}
        onDownloadPDF={handleDownloadPDF}
      />

      <div className="space-y-6">
        {employees
          .filter(emp => emp.name.toLowerCase().includes(searchTerm.toLowerCase()))
          .map((employee) => {
            const employeeLeaves = leaveData.filter(leave => leave.employeeId === employee._id);
            const remainingDays = getRemainingDays(employee._id);
            const allowance = getEmployeeAllowance(employee._id);
            const usedDays = getEmployeeUsedDays(employee._id);

            const employeeLeave = {
              _id: '',
              employeeId: employee._id,
              startDate: new Date(),
              endDate: new Date(),
              type: '',
              description: '',
              annualAllowance: allowance,
              usedDays: usedDays
            };

            return (
              <EmployeeLeaveCard
                key={employee._id}
                employee={employee}
                employeeLeave={employeeLeave}
                employeeLeaves={employeeLeaves}
                remainingDays={remainingDays}
                onDeleteLeave={onDeleteLeave}
              />
            );
          })}
      </div>
    </>
  );
};

export default LeaveDashboard;