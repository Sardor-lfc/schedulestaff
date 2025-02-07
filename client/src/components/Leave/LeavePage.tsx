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
  Delete as DeleteIcon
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

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="min-h-screen p-6" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
        <div id="leave-content" className="max-w-7xl mx-auto space-y-6 mt-20">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Paper className="p-6 flex items-center space-x-4" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}>
              <div className="p-3 rounded-full bg-blue-100">
                <CalendarMonth className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Employees</p>
                <h3 className="text-2xl font-bold">{employees.length}</h3>
              </div>
            </Paper>

            <Paper className="p-6 flex items-center space-x-4" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}>
              <div className="p-3 rounded-full bg-green-100">
                <EventAvailable className="text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Active Leaves</p>
                <h3 className="text-2xl font-bold">
                  {leaveData.filter(leave => new Date(leave.endDate) >= new Date()).length}
                </h3>
              </div>
            </Paper>

            <Paper className="p-6 flex items-center space-x-4" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}>
              <div className="p-3 rounded-full bg-purple-100">
                <WorkOff className="text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Leave Days</p>
                <h3 className="text-2xl font-bold">
                  {leaveData.reduce((acc, curr) => acc + (curr.usedDays || 0), 0)}
                </h3>
              </div>
            </Paper>

            <Paper className="p-6 flex items-center space-x-4" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}>
              <div className="p-3 rounded-full bg-orange-100">
                <Timeline className="text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Returns</p>
                <h3 className="text-2xl font-bold">
                  {leaveData.filter(leave => new Date(leave.endDate) >= new Date()).length}
                </h3>
              </div>
            </Paper>
          </div>

          {/* Header Controls */}
          <Paper className="p-4 mb-6" style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex space-x-3">
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setOpenModal(true)}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                >
                  Add Holiday
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={handleDownloadPDF}
                  className="border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  Download PDF
                </Button>
              </div>
              
              <TextField
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="min-w-[300px]"
                InputProps={{
                  startAdornment: <SearchIcon className="text-gray-400 mr-2" />,
                  className: "bg-white rounded-md"
                }}
              />
              
              <div className="flex items-center space-x-2">
                <IconButton onClick={handlePreviousMonth} className="hover:bg-gray-100">
                  <ChevronLeft />
                </IconButton>
                <Typography variant="h6" className="min-w-[150px] text-center">
                  {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </Typography>
                <IconButton onClick={handleNextMonth} className="hover:bg-gray-100">
                  <ChevronRight />
                </IconButton>
              </div>
            </div>
          </Paper>

          {/* Employee Cards */}
          <div className="grid grid-cols-1 gap-6">
            {employees
              .filter(emp => emp.name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map((employee) => {
                const employeeLeave = leaveData.find(leave => leave.employeeId === employee._id);
                const employeeLeaves = leaveData.filter(leave => leave.employeeId === employee._id);

                return (
                  <Paper 
                    key={employee._id} 
                    className="overflow-hidden transition-all duration-300 hover:shadow-lg"
                    style={{ backgroundColor: 'var(--bg-color)', borderColor: 'var(--border-color)' }}
                  >
                    <div className="p-6">
                      <div className="flex flex-wrap items-center justify-between gap-6">
                        {/* Employee Info */}
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
                            {employee.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="text-xl font-semibold">{employee.name}</h3>
                            <p className="text-gray-500">{employee.position}</p>
                          </div>
                        </div>

                        {/* Leave Stats */}
                        <div className="flex space-x-6">
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Annual Allowance</p>
                            <p className="text-xl font-semibold">{employeeLeave?.annualAllowance || "0"}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Used Days</p>
                            <p className="text-xl font-semibold">{employeeLeave?.usedDays || 0}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Remaining</p>
                            <p className="text-xl font-semibold">{getRemainingDays(employee._id)}</p>
                          </div>
                        </div>
                      </div>

                      {/* Leave History */}
                      {employeeLeaves && employeeLeaves.length > 0 && (
                        <div className="mt-6">
                          <h4 className="text-lg font-semibold mb-4">Leave History</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {employeeLeaves.map((leave) => (
                              <div 
                                key={leave._id}
                                className="p-4 rounded-lg border transition-all duration-300 hover:shadow-md"
                                style={{ 
                                  backgroundColor: 'var(--bg-color)',
                                  borderColor: 'var(--border-color)'
                                }}
                              >
                                <div className="flex justify-between items-start">
                                  <div>
                                    <span className="inline-block px-3 py-1 rounded-full text-sm font-medium mb-2"
                                      style={{
                                        backgroundColor: leave.type ? (
                                          leave.type === 'vacation' ? 'rgba(76, 175, 80, 0.1)' :
                                          leave.type === 'sick' ? 'rgba(244, 67, 54, 0.1)' :
                                          'rgba(33, 150, 243, 0.1)'
                                        ) : 'rgba(33, 150, 243, 0.1)',
                                        color: leave.type ? (
                                          leave.type === 'vacation' ? '#4CAF50' :
                                          leave.type === 'sick' ? '#F44336' :
                                          '#2196F3'
                                        ) : '#2196F3'
                                      }}
                                    >
                                      {leave.type ? leave.type.charAt(0).toUpperCase() + leave.type.slice(1) : 'Leave'}
                                    </span>
                                    <p className="text-sm font-medium">
                                      {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                                    </p>
                                    {leave.description && (
                                      <p className="text-sm text-gray-500 mt-2">
                                        {leave.description}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium px-2 py-1 bg-gray-100 rounded">
                                      {Math.ceil((new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 60 * 60 * 24) + 1)} days
                                    </span>
                                    <IconButton 
                                      size="small" 
                                      onClick={() => handleDeleteLeave(leave._id)}
                                      className="text-red-500 hover:bg-red-50"
                                    >
                                      <DeleteIcon fontSize="small" />
                                    </IconButton>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </Paper>
                );
              })}
          </div>
        </div>

        {/* Add Holiday Modal */}
        <Dialog 
          open={openModal} 
          onClose={() => setOpenModal(false)}
          className="rounded-lg"
        >
          <DialogTitle className="bg-gray-50 border-b">Add Holiday</DialogTitle>
          <DialogContent className="p-6">
            <div className="space-y-4 mt-2">
              <FormControl fullWidth>
                <InputLabel>Employee</InputLabel>
                <Select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="bg-white"
                >
                  {employees.map((employee) => (
                    <MenuItem key={employee._id} value={employee._id}>
                      {employee.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Leave Type</InputLabel>
                <Select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="bg-white"
                >
                  <MenuItem value="vacation">Vacation</MenuItem>
                  <MenuItem value="sick">Sick Leave</MenuItem>
                  <MenuItem value="personal">Personal Leave</MenuItem>
                </Select>
              </FormControl>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={(date) => setStartDate(date)}
                className="bg-white w-full"
              />
              <DatePicker
                label="End Date"
                value={endDate}
                onChange={(date) => setEndDate(date)}
                className="bg-white w-full"
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="bg-white"
              />
            </div>
          </DialogContent>
          <DialogActions className="p-4 bg-gray-50 border-t">
            <Button onClick={() => setOpenModal(false)} className="text-gray-600 hover:bg-gray-100">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitLeave} 
              variant="contained"
              className="bg-blue-600 hover:bg-blue-700"
            >
              Submit
            </Button>
          </DialogActions>
        </Dialog>

        {/* Set Allowance Modal */}
        <Dialog 
          open={allowanceModal} 
          onClose={() => setAllowanceModal(false)}
          className="rounded-lg"
        >
          <DialogTitle className="bg-gray-50 border-b">Set Annual Leave Allowance</DialogTitle>
          <DialogContent className="p-6">
            <TextField
              type="number"
              label="Annual Allowance (days)"
              value={annualAllowance}
              onChange={(e) => setAnnualAllowance(Number(e.target.value))}
              fullWidth
              className="mt-2 bg-white"
            />
          </DialogContent>
          <DialogActions className="p-4 bg-gray-50 border-t">
            <Button onClick={() => setAllowanceModal(false)} className="text-gray-600 hover:bg-gray-100">
              Cancel
            </Button>
            <Button 
              onClick={handleSetAllowance} 
              variant="contained"
              className="bg-blue-600 hover:bg-blue-700"
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>

        <AIChat onLeaveBooked={handleRefreshData} />
      </div>
    </LocalizationProvider>
  );
};

export default LeavePage; 