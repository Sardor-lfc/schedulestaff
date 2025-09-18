import React, { useState, useEffect } from 'react';
import { CalendarDays } from 'lucide-react';
//import html2pdf from 'html2pdf.js';
import { Employee } from '../../types/employee';
import AIChat from '../AIChat/AIChat';
import LeaveStatsCards from './LeaveStatsCards';
import LeaveControls from './LeaveControls';
import EmployeeLeaveCard from './EmployeeLeaveCard';
import AddLeaveModal from './AddLeaveModal';
import SetAllowanceModal from './SetAllowanceModal';


interface LeaveData {
  _id: string;
  employeeId: string;
  startDate: Date;
  endDate: Date;
  type: string;
  description: string;
  annualAllowance: number;
  usedDays: number;
}

const LeavePage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaveData, setLeaveData] = useState<LeaveData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [openModal, setOpenModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [leaveType, setLeaveType] = useState('vacation');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [description, setDescription] = useState('');
  const [allowanceModal, setAllowanceModal] = useState(false);
  const [annualAllowance, setAnnualAllowance] = useState(0);
  const [refreshData, setRefreshData] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchLeaveData();
  }, [refreshData]);

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`);
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const fetchLeaveData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave`);
      const data = await response.json();
      setLeaveData(data);
    } catch (error) {
      console.error('Error fetching leave data:', error);
    }
  };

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

  const handleSubmitLeave = async () => {
    if (!selectedEmployee || !startDate || !endDate || !leaveType) return;

    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave`, {
        method: 'POST',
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
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          annualAllowance,
        }),
      });

      if (response.ok) {
        await fetchLeaveData();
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

  const getRemainingDays = (employeeId: string) => {
    const employeeLeave = leaveData.find(leave => leave.employeeId === employeeId);
    if (!employeeLeave) return 0;
    return employeeLeave.annualAllowance - employeeLeave.usedDays;
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('leave-content');
    if (!element) return;

    // PDF download functionality would be implemented here
    // Example: html2pdf().set(options).from(element).save();
    console.log('PDF download functionality not implemented yet');
  };

  const handleRefreshData = () => {
    setRefreshData(prev => !prev);
  };

  const handleDeleteLeave = async (leaveId: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/${leaveId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setRefreshData(prev => !prev);
      }
    } catch (error) {
      console.error('Error deleting leave:', error);
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-['Inter',_system-ui,_sans-serif] pt-20">
      <div id="leave-content" className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header Section */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl">
              <CalendarDays className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight font-['Poppins',_sans-serif] leading-tight">
                Leave Management
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mt-2 font-medium leading-relaxed font-['Inter',_system-ui,_sans-serif]">
                Streamline team time-off requests and track leave balances
              </p>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <LeaveStatsCards employees={employees} leaveData={leaveData} />

        {/* Header Controls */}
        <LeaveControls
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          currentDate={currentDate}
          onPreviousMonth={handlePreviousMonth}
          onNextMonth={handleNextMonth}
          onOpenAddModal={() => setOpenModal(true)}
          onOpenAllowanceModal={() => setAllowanceModal(true)}
          onDownloadPDF={handleDownloadPDF}
        />

        {/* Employee Cards */}
        <div className="space-y-6">
          {employees
            .filter(emp => emp.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((employee) => {
              const employeeLeave = leaveData.find(leave => leave.employeeId === employee._id);
              const employeeLeaves = leaveData.filter(leave => leave.employeeId === employee._id);
              const remainingDays = getRemainingDays(employee._id);

              return (
                <EmployeeLeaveCard
                  key={employee._id}
                  employee={employee}
                  employeeLeave={employeeLeave}
                  employeeLeaves={employeeLeaves}
                  remainingDays={remainingDays}
                  onDeleteLeave={handleDeleteLeave}
                />
              );
            })}
        </div>

        {/* Modals */}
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

        <AIChat onLeaveBooked={handleRefreshData} />
      </div>
    </div>
  );
};

export default LeavePage; 