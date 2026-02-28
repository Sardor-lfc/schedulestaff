import React, { useState } from 'react';
import { Employee } from '../../types/employee';
import AIChat from '../AIChat/AIChat';
import { useLeaveData } from './hooks/useLeaveData';
import { LeaveHeader } from './components/shared';
import { LeaveDashboard } from './components/dashboard';
import { LeaveApprovalDashboard } from './components/approval';
import { AddLeaveModal, SetAllowanceModal } from './components/shared';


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

const LeavePage = () => {
  const {
    employees,
    leaveData,
    getRemainingDays,
    getEmployeeAllowance,
    getEmployeeUsedDays,
    handleRefreshData,
    fetchLeaveData,
    fetchLeaveSummary
  } = useLeaveData();

  const [openModal, setOpenModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [leaveType, setLeaveType] = useState('vacation');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [description, setDescription] = useState('');
  const [allowanceModal, setAllowanceModal] = useState(false);
  const [annualAllowance, setAnnualAllowance] = useState(0);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'approvals'>('dashboard');
  const [currentUserId] = useState('60f7b3b3c3e8a1234567890a');


  const handleSubmitLeave = async () => {
    if (!selectedEmployee || !startDate || !endDate || !leaveType) return;

    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employeeId: selectedEmployee,
          startDate,
          endDate,
          type: leaveType,
          description,
        }),
      });

      if (response.ok) {
        await fetchLeaveData();
        setOpenModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error submitting leave:', error);
    }
  };

  const handleSetAllowance = async () => {
    if (!selectedEmployee || !annualAllowance) return;

    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/allowance/${selectedEmployee}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          annualAllowance,
        }),
      });

      if (response.ok) {
        await fetchLeaveData();
        await fetchLeaveSummary();
        setAllowanceModal(false);
        setAnnualAllowance(0);
        setSelectedEmployee('');
      }
    } catch (error) {
      console.error('Error setting allowance:', error);
    }
  };

  const resetForm = () => {
    setSelectedEmployee('');
    setLeaveType('vacation');
    setStartDate(null);
    setEndDate(null);
    setDescription('');
  };


  const handleDeleteLeave = async (leaveId: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/${leaveId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        handleRefreshData();
      }
    } catch (error) {
      console.error('Error deleting leave:', error);
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-['Inter',_system-ui,_sans-serif] pt-20">
      <div id="leave-content" className="max-w-7xl mx-auto p-6 space-y-8">
        <LeaveHeader activeTab={activeTab} setActiveTab={setActiveTab} />

        {activeTab === 'dashboard' ? (
          <LeaveDashboard
            employees={employees}
            leaveData={leaveData}
            getRemainingDays={getRemainingDays}
            getEmployeeAllowance={getEmployeeAllowance}
            getEmployeeUsedDays={getEmployeeUsedDays}
            onDeleteLeave={handleDeleteLeave}
            onOpenAddModal={() => setOpenModal(true)}
            onOpenAllowanceModal={() => setAllowanceModal(true)}
          />
        ) : (
          <LeaveApprovalDashboard currentUserId={currentUserId} />
        )}

        <AddLeaveModal
          isOpen={openModal}
          onClose={() => setOpenModal(false)}
          employees={employees}
          selectedEmployee={selectedEmployee}
          setSelectedEmployee={setSelectedEmployee}
          leaveType={leaveType}
          setLeaveType={setLeaveType}
          startDate={startDate}
          setStartDate={setStartDate}
          endDate={endDate}
          setEndDate={setEndDate}
          description={description}
          setDescription={setDescription}
          onSubmit={() => {
            handleSubmitLeave();
            setOpenModal(false);
          }}
        />

        <SetAllowanceModal
          isOpen={allowanceModal}
          onClose={() => setAllowanceModal(false)}
          employees={employees}
          selectedEmployee={selectedEmployee}
          setSelectedEmployee={setSelectedEmployee}
          annualAllowance={annualAllowance}
          setAnnualAllowance={setAnnualAllowance}
          onSubmit={() => {
            handleSetAllowance();
            setAllowanceModal(false);
          }}
        />

        <AIChat onLeaveBooked={() => {
          console.log('onLeaveBooked callback triggered!');
          handleRefreshData();
        }} />
      </div>
    </div>
  );
};

export default LeavePage; 