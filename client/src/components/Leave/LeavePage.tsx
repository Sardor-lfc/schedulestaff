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
  Search as SearchIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers';
//import html2pdf from 'html2pdf.js';
import { Employee } from '../../types/employee';
import AIChat from '../AIChat/AIChat';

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

  return (
    <div className="min-h-screen   p-6"  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      <div id="leave-content" className="max-w-7xl mx-auto space-y-6 mt-20">
        {/* Header with controls */}
        <div className=" rounded-lg shadow-md p-4 flex flex-wrap justify-between items-center gap-4 border-2 border-solid" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex space-x-3">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenModal(true)}
              className="bg-blue-600 hover:bg-blue-700"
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
          
          <div className="flex-grow max-w-md">
            <TextField
              fullWidth
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon className="text-gray-400 mr-2" />,
				  className: " bg-gray-50 rounded-md"
				
              }}
            />
          </div>
          <div className="flex items-center space-x-2">
            <IconButton onClick={handlePreviousMonth} className="hover:bg-gray-100">
              <ChevronLeft />
            </IconButton>
            <Typography className="  font-medium min-w-[150px] text-center"  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </Typography>
            <IconButton onClick={handleNextMonth} className="hover:bg-gray-100">
              <ChevronRight />
            </IconButton>
          </div>
        </div>

        {/* Employee Leave Cards */}
        <div className="space-y-4">
          {employees
            .filter(emp => emp.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .map((employee) => {
              const employeeLeave = leaveData.find(leave => leave.employeeId === employee._id);
              return (
                <div key={employee._id} className="rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200 border-2 border-solid" style={{ 
                  backgroundColor: 'var(--bg-color)', 
                  color: 'var(--text-color)',
                  borderColor: 'var(--border-color)'
                }}>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Employee Info */}
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>{employee.name}</h3>
                      <p className="text-sm  "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>{employee.position}</p>
                    </div>

                    {/* Leave Statistics */}
                    <div className="space-y-1">
                      <p className="text-sm font-medium  "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>Annual Allowance</p>
                      <div className="flex items-center space-x-2">
                        <span className="text-lg font-semibold "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
                          {employeeLeave?.annualAllowance || "0"} days
                        </span>
                        {!employeeLeave?.annualAllowance && (
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedEmployee(employee._id);
                              setAllowanceModal(true);
                            }}
                            className="text-blue-600 hover:bg-blue-50 min-w-[60px]"
                          >
                            Set
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-medium  "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>Used Days</p>
                      <p className="text-lg font-semibold  "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
                        {employeeLeave?.usedDays || 0} days
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-medium  "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>Remaining Days</p>
                      <p className="text-lg font-semibold  "  style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
                        {getRemainingDays(employee._id)} days
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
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
    </div>
  );
};

export default LeavePage; 