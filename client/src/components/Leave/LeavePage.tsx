import React, { useState, useEffect } from 'react';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { 
  Button, 
  TextField, 
  Paper, 
  IconButton, 
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Add as AddIcon,
  Download as DownloadIcon,
  Search as SearchIcon,
  CalendarMonth,
  WorkOff,
  Timeline,
  EventAvailable,
  Delete as DeleteIcon,
  Settings as SettingsIcon,
  TrendingUp,
  People as Users,
  AccessTime as Clock
} from '@mui/icons-material';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
//import html2pdf from 'html2pdf.js';
import { Employee } from '../../types/employee';
import AIChat from '../AIChat/AIChat';

const formatDate = (date: Date | string) => {
  return new Date(date).toLocaleDateString();
};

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
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/employees`);
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const fetchLeaveData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/leave`);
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
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/leave`, {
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
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/leave/allowance/${selectedEmployee}`, {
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

    const opt = {
      margin: 1,
      filename: 'leave-report.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    //html2pdf().set(opt).from(element).save();
  };

  const handleRefreshData = () => {
    setRefreshData(prev => !prev);
  };

  const handleDeleteLeave = async (leaveId: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/leave/${leaveId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setRefreshData(prev => !prev);
      }
    } catch (error) {
      console.error('Error deleting leave:', error);
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'vacation':
        return {
          bg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
          text: 'text-emerald-700',
          light: 'bg-emerald-50',
          border: 'border-emerald-200'
        };
      case 'sick':
        return {
          bg: 'bg-gradient-to-r from-red-400 to-pink-500',
          text: 'text-red-700',
          light: 'bg-red-50',
          border: 'border-red-200'
        };
      case 'personal':
        return {
          bg: 'bg-gradient-to-r from-blue-400 to-indigo-500',
          text: 'text-blue-700',
          light: 'bg-blue-50',
          border: 'border-blue-200'
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-gray-400 to-gray-500',
          text: 'text-gray-700',
          light: 'bg-gray-50',
          border: 'border-gray-200'
        };
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 md:p-6">
        {/* Floating background elements for visual appeal */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
          <div className="absolute top-40 -left-20 w-60 h-60 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
        </div>

        <div id="leave-content" className="relative max-w-7xl mx-auto space-y-8 mt-20">
          {/* Header Section */}
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-slate-800 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
              Leave Management
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Streamline your team's time-off requests with our intelligent leave management system
            </p>
          </div>

          {/* Enhanced Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[
              {
                title: "Total Employees",
                value: employees.length,
                icon: Users,
                gradient: "from-blue-500 to-blue-600",
                bgGradient: "from-blue-50 to-blue-100",
                change: "+12%",
                trend: "up"
              },
              {
                title: "Active Leaves",
                value: leaveData.filter(leave => new Date(leave.endDate) >= new Date()).length,
                icon: EventAvailable,
                gradient: "from-emerald-500 to-teal-600",
                bgGradient: "from-emerald-50 to-teal-100",
                change: "-8%",
                trend: "down"
              },
              {
                title: "Total Leave Days",
                value: leaveData.reduce((acc, curr) => acc + (curr.usedDays || 0), 0),
                icon: Clock,
                gradient: "from-purple-500 to-purple-600",
                bgGradient: "from-purple-50 to-purple-100",
                change: "+24%",
                trend: "up"
              },
              {
                title: "Pending Returns",
                value: leaveData.filter(leave => new Date(leave.endDate) >= new Date()).length,
                icon: TrendingUp,
                gradient: "from-orange-500 to-amber-600",
                bgGradient: "from-orange-50 to-amber-100",
                change: "+5%",
                trend: "up"
              }
            ].map((stat, index) => (
              <div
                key={index}
                className={`relative group overflow-hidden rounded-2xl bg-gradient-to-br ${stat.bgGradient} p-6 shadow-lg shadow-slate-200/50 border border-white/50 backdrop-blur-sm hover:shadow-xl hover:shadow-slate-300/50 transition-all duration-500 hover:-translate-y-1`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`text-sm font-semibold px-2 py-1 rounded-full ${
                    stat.trend === 'up' ? 'text-emerald-700 bg-emerald-100' : 'text-red-700 bg-red-100'
                  }`}>
                    {stat.change}
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-slate-800 mb-1">{stat.value}</h3>
                  <p className="text-slate-600 text-sm font-medium">{stat.title}</p>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            ))}
          </div>

          {/* Enhanced Header Controls */}
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 shadow-2xl shadow-slate-200/50 border border-white/50 mb-8">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setOpenModal(true)}
                  className="group relative overflow-hidden px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-300 hover:-translate-y-0.5 hover:scale-105"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative flex items-center space-x-2">
                    <AddIcon className="w-5 h-5" />
                    <span>Add Leave</span>
                  </div>
                </button>
                
                <button
                  onClick={handleDownloadPDF}
                  className="group px-6 py-3 bg-white/80 backdrop-blur-sm text-slate-700 font-semibold rounded-xl border border-slate-200 hover:bg-white hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
                >
                  <div className="flex items-center space-x-2">
                    <DownloadIcon className="w-5 h-5" />
                    <span>Export PDF</span>
                  </div>
                </button>

                <button
                  onClick={() => setAllowanceModal(true)}
                  className="group px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/40 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <div className="flex items-center space-x-2">
                    <SettingsIcon className="w-5 h-5" />
                    <span>Set Allowance</span>
                  </div>
                </button>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search employees..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-3 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 min-w-[280px] shadow-sm"
                  />
                </div>
                
                <div className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-xl p-2 border border-slate-200">
                  <button
                    onClick={handlePreviousMonth}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
                  >
                    <ChevronLeft className="w-5 h-5 text-slate-600" />
                  </button>
                  <div className="px-4 py-2 text-lg font-semibold text-slate-800 min-w-[160px] text-center">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </div>
                  <button
                    onClick={handleNextMonth}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200"
                  >
                    <ChevronRight className="w-5 h-5 text-slate-600" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Employee Cards */}
          <div className="space-y-6">
            {employees
              .filter(emp => emp.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((employee, index) => {
                const employeeLeave = leaveData.find(leave => leave.employeeId === employee._id);
                const employeeLeaves = leaveData.filter(leave => leave.employeeId === employee._id);
                const remainingDays = getRemainingDays(employee._id);
                const usedPercentage = employeeLeave ? (employeeLeave.usedDays / employeeLeave.annualAllowance) * 100 : 0;

                return (
                  <div 
                    key={employee._id}
                    className="group bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/50 border border-white/50 overflow-hidden hover:shadow-2xl hover:shadow-slate-300/50 transition-all duration-500 hover:-translate-y-1"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="p-8">
                      {/* Employee Header */}
                      <div className="flex flex-wrap items-center justify-between gap-6 mb-8">
                        <div className="flex items-center space-x-6">
                          <div className="relative">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-500/25">
                              {employee.name.charAt(0)}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white"></div>
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-slate-800 mb-1">{employee.name}</h3>
                            <p className="text-slate-600 font-medium">{employee.position}</p>
                          </div>
                        </div>

                        {/* Leave Statistics */}
                        <div className="grid grid-cols-3 gap-6">
                          <div className="text-center p-4 bg-blue-50 rounded-2xl border border-blue-100">
                            <p className="text-sm text-blue-600 font-semibold mb-1">Annual Allowance</p>
                            <p className="text-2xl font-bold text-blue-700">{employeeLeave?.annualAllowance || "0"}</p>
                          </div>
                          <div className="text-center p-4 bg-orange-50 rounded-2xl border border-orange-100">
                            <p className="text-sm text-orange-600 font-semibold mb-1">Used Days</p>
                            <p className="text-2xl font-bold text-orange-700">{employeeLeave?.usedDays || 0}</p>
                          </div>
                          <div className="text-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                            <p className="text-sm text-emerald-600 font-semibold mb-1">Remaining</p>
                            <p className="text-2xl font-bold text-emerald-700">{remainingDays}</p>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      {employeeLeave && (
                        <div className="mb-8">
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-sm font-semibold text-slate-700">Leave Usage</span>
                            <span className="text-sm font-bold text-slate-800">{usedPercentage.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-1000 ${
                                usedPercentage > 80 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                                usedPercentage > 60 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                                'bg-gradient-to-r from-emerald-500 to-teal-600'
                              }`}
                              style={{ width: `${Math.min(usedPercentage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      )}

                      {/* Leave History */}
                      {employeeLeaves && employeeLeaves.length > 0 && (
                        <div>
                          <h4 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                            <CalendarMonth className="w-6 h-6 mr-3 text-blue-600" />
                            Leave History
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {employeeLeaves.map((leave) => {
                              const colors = getLeaveTypeColor(leave.type);
                              const days = Math.ceil((new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 60 * 60 * 24) + 1);
                              
                              return (
                                <div 
                                  key={leave._id}
                                  className={`group relative p-5 rounded-2xl border-2 ${colors.border} ${colors.light} hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}
                                >
                                  <div className="flex justify-between items-start mb-4">
                                    <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-bold ${colors.bg} text-white shadow-lg`}>
                                      {leave.type.charAt(0).toUpperCase() + leave.type.slice(1)}
                                    </span>
                                    <div className="flex items-center space-x-2">
                                      <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-semibold">
                                        {days} day{days !== 1 ? 's' : ''}
                                      </span>
                                      <button 
                                        onClick={() => handleDeleteLeave(leave._id)}
                                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200 opacity-0 group-hover:opacity-100"
                                      >
                                        <DeleteIcon className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                  <p className="text-sm font-semibold text-slate-800 mb-2">
                                    {formatDate(leave.startDate)} → {formatDate(leave.endDate)}
                                  </p>
                                  {leave.description && (
                                    <p className="text-sm text-slate-600 line-clamp-2">
                                      {leave.description}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {(!employeeLeaves || employeeLeaves.length === 0) && (
                        <div className="text-center py-12">
                          <WorkOff className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                          <p className="text-slate-500 text-lg">No leave history available</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Enhanced Add Holiday Modal */}
        <Dialog 
          open={openModal} 
          onClose={() => setOpenModal(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            className: "rounded-3xl overflow-hidden shadow-2xl",
            style: { backgroundColor: 'transparent' }
          }}
        >
          <div className="bg-white/95 backdrop-blur-xl">
            <DialogTitle className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-center py-6">
              <div className="flex items-center justify-center space-x-3">
                <AddIcon className="w-8 h-8" />
                <span className="text-2xl font-bold">Add New Leave</span>
              </div>
            </DialogTitle>
            <DialogContent className="p-8">
              <div className="space-y-6 mt-2">
                <FormControl fullWidth>
                  <InputLabel className="text-slate-700 font-semibold">Employee</InputLabel>
                  <Select
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                    className="bg-white rounded-xl"
                  >
                    {employees.map((employee) => (
                      <MenuItem key={employee._id} value={employee._id}>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold">
                            {employee.name.charAt(0)}
                          </div>
                          <span>{employee.name}</span>
                        </div>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel className="text-slate-700 font-semibold">Leave Type</InputLabel>
                  <Select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value)}
                    className="bg-white rounded-xl"
                  >
                    <MenuItem value="vacation">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500"></div>
                        <span>Vacation</span>
                      </div>
                    </MenuItem>
                    <MenuItem value="sick">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded-full bg-gradient-to-r from-red-400 to-pink-500"></div>
                        <span>Sick Leave</span>
                      </div>
                    </MenuItem>
                    <MenuItem value="personal">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500"></div>
                        <span>Personal Leave</span>
                      </div>
                    </MenuItem>
                  </Select>
                </FormControl>
                <div className="grid grid-cols-2 gap-4">
                  <DatePicker
                    label="Start Date"
                    value={startDate}
                    onChange={(date) => setStartDate(date)}
                    className="bg-white w-full rounded-xl"
                  />
                  <DatePicker
                    label="End Date"
                    value={endDate}
                    onChange={(date) => setEndDate(date)}
                    className="bg-white w-full rounded-xl"
                  />
                </div>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-white rounded-xl"
                  placeholder="Add any additional notes or comments..."
                />
              </div>
            </DialogContent>
            <DialogActions className="p-6 bg-slate-50 border-t border-slate-200">
              <button
                onClick={() => setOpenModal(false)}
                className="px-6 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button 
                onClick={handleSubmitLeave}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
              >
                Create Leave Request
              </button>
            </DialogActions>
          </div>
        </Dialog>

        {/* Enhanced Set Allowance Modal */}
        <Dialog 
          open={allowanceModal} 
          onClose={() => setAllowanceModal(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            className: "rounded-3xl overflow-hidden shadow-2xl",
            style: { backgroundColor: 'transparent' }
          }}
        >
          <div className="bg-white/95 backdrop-blur-xl">
            <DialogTitle className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-center py-6">
              <div className="flex items-center justify-center space-x-3">
                <SettingsIcon className="w-8 h-8" />
                <span className="text-2xl font-bold">Set Leave Allowance</span>
              </div>
            </DialogTitle>
            <DialogContent className="p-8">
              <div className="space-y-6">
                <FormControl fullWidth>
                  <InputLabel className="text-slate-700 font-semibold">Employee</InputLabel>
                  <Select
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                    className="bg-white rounded-xl"
                  >
                    {employees.map((employee) => (
                      <MenuItem key={employee._id} value={employee._id}>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center text-white text-sm font-bold">
                            {employee.name.charAt(0)}
                          </div>
                          <span>{employee.name}</span>
                        </div>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  type="number"
                  label="Annual Allowance (days)"
                  value={annualAllowance}
                  onChange={(e) => setAnnualAllowance(Number(e.target.value))}
                  fullWidth
                  className="bg-white rounded-xl"
                  placeholder="Enter number of leave days per year"
                />
              </div>
            </DialogContent>
            <DialogActions className="p-6 bg-slate-50 border-t border-slate-200">
              <button
                onClick={() => setAllowanceModal(false)}
                className="px-6 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button 
                onClick={handleSetAllowance}
                className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
              >
                Save Allowance
              </button>
            </DialogActions>
          </div>
        </Dialog>

        <AIChat onLeaveBooked={handleRefreshData} />
      </div>
    </LocalizationProvider>
  );
};

export default LeavePage; 