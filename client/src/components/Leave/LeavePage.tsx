import React, { useState } from 'react';
import { useLeaveData } from './hooks/useLeaveData';
import { LeaveHeader } from './components/shared';
import { LeaveDashboard } from './components/dashboard';
import { LeaveApprovalDashboard } from './components/approval';
import { AddLeaveModal, SetAllowanceModal } from './components/shared';
import { useUserContext } from '../../UserContext';
import { useCreateLeave, useDeleteLeave, useSetAllowance } from './queries';

const LeavePage = () => {
  const {
    employees,
    leaveData,
    loading,
    getRemainingDays,
    getEmployeeAllowance,
    getEmployeeUsedDays
  } = useLeaveData();

  const createLeave = useCreateLeave();
  const deleteLeave = useDeleteLeave();
  const setAllowance = useSetAllowance();

  const userContext = useUserContext();
  const currentUserId = userContext?.userInfo?.id ?? '';

  const [openModal, setOpenModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [leaveType, setLeaveType] = useState('vacation');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [description, setDescription] = useState('');
  const [allowanceModal, setAllowanceModal] = useState(false);
  const [annualAllowance, setAnnualAllowance] = useState(0);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'approvals'>('dashboard');


  const handleSubmitLeave = async () => {
    if (!selectedEmployee || !startDate || !endDate || !leaveType) return;

    try {
      await createLeave.mutateAsync({
        employeeId: selectedEmployee,
        startDate,
        endDate,
        type: leaveType,
        description
      });
      setOpenModal(false);
      resetForm();
    } catch (error) {
      console.error('Error submitting leave:', error);
    }
  };

  const handleSetAllowance = async () => {
    if (!selectedEmployee || !annualAllowance) return;

    try {
      await setAllowance.mutateAsync({ employeeId: selectedEmployee, annualAllowance });
      setAllowanceModal(false);
      setAnnualAllowance(0);
      setSelectedEmployee('');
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

  const handleDeleteLeave = (leaveId: string) => {
    deleteLeave.mutate(leaveId);
  };


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 pt-20">
      <div id="leave-content" className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 sm:space-y-8">
        <LeaveHeader activeTab={activeTab} setActiveTab={setActiveTab} />

        {activeTab === 'dashboard' ? (
          <LeaveDashboard
            employees={employees}
            leaveData={leaveData}
            loading={loading}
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

      </div>
    </div>
  );
};

export default LeavePage; 