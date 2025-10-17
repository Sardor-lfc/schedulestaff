import React, { useState, useEffect } from "react";
import "./EmployeeSelector.css";

// Employee interface matching the backend schema
interface Employee {
  _id: string;
  name: string;
  position?: string;
  department?: string;
  email?: string;
  picture?: string;
  employmentStatus?: string;
}

interface EmployeeSelectorProps {
  onSelectEmployee: (employee: Employee | null) => void;
  onSelectAll: (selectAll: boolean) => void;
  currentUserId: string;
  isAllSelected: boolean;
}

/**
 * EmployeeSelector Component
 *
 * Fetches and displays a list of employees for the user to chat with.
 * When an employee is selected, it creates a direct message room.
 */
export function EmployeeSelector({ onSelectEmployee, onSelectAll, currentUserId, isAllSelected }: EmployeeSelectorProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  // Fetch employees from the backend
  useEffect(() => {
    async function fetchEmployees() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch("http://localhost:4000/employees", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch employees");
        }

        const data = await response.json();

        // Filter out current user from the list
        const filteredData = data.filter((emp: Employee) => emp._id !== currentUserId);

        setEmployees(filteredData);
        setFilteredEmployees(filteredData);
      } catch (err) {
        console.error("Error fetching employees:", err);
        setError("Failed to load employees");
      } finally {
        setIsLoading(false);
      }
    }

    fetchEmployees();
  }, [currentUserId]);

  // Filter employees based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredEmployees(employees);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = employees.filter(
      (emp) =>
        emp.name?.toLowerCase().includes(query) ||
        emp.position?.toLowerCase().includes(query) ||
        emp.department?.toLowerCase().includes(query) ||
        emp.email?.toLowerCase().includes(query)
    );
    setFilteredEmployees(filtered);
  }, [searchQuery, employees]);

  // Handle employee selection
  const handleSelectEmployee = (employee: Employee) => {
    // If clicking the same employee, unselect them
    if (selectedEmployee?._id === employee._id) {
      setSelectedEmployee(null);
      onSelectEmployee(null);
    } else {
      setSelectedEmployee(employee);
      onSelectEmployee(employee);
    }
  };

  // Clear selection
  const handleClearSelection = () => {
    setSelectedEmployee(null);
    onSelectEmployee(null);
    onSelectAll(false);
  };

  // Handle "Select All" checkbox
  const handleSelectAllChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    onSelectAll(checked);
    if (checked) {
      // Clear individual selection when selecting all
      setSelectedEmployee(null);
    }
  };

  // Check if an employee is selected
  const isEmployeeSelected = (employeeId: string): boolean => {
    return selectedEmployee !== null && selectedEmployee._id === employeeId;
  };

  if (isLoading) {
    return <div className="employee-selector-loading">Loading employees...</div>;
  }

  if (error) {
    return <div className="employee-selector-error">{error}</div>;
  }

  return (
    <div className="employee-selector">
      <div className="employee-selector-header">
        <h3>Select Employee to Chat</h3>
      </div>

      {/* Select All Employees Checkbox */}
      {!selectedEmployee && (
        <div className="select-all-container">
          <label className="select-all-label">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={handleSelectAllChange}
              className="select-all-checkbox"
            />
            <span className="select-all-text">
              <strong>Broadcast to All Employees</strong>
              <small>Send message to everyone at once</small>
            </span>
          </label>
        </div>
      )}

      {isAllSelected && (
        <div className="selected-employee-info broadcast-mode">
          <div className="broadcast-icon">
            📢
          </div>
          <div className="selected-employee-details">
            <h4>Broadcasting to All Employees</h4>
            <p className="broadcast-count">{employees.length} employees will receive your message</p>
          </div>
        </div>
      )}

      {!isAllSelected && (
        <>
          <input
            type="text"
            className="employee-search"
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <div className="employee-list">
            {filteredEmployees.length === 0 ? (
              <div className="no-employees">No employees found</div>
            ) : (
              filteredEmployees.map((employee) => (
                <div
                  key={employee._id}
                  className="employee-item"
                  onClick={() => handleSelectEmployee(employee)}
                >
                  <input
                    type="checkbox"
                    checked={isEmployeeSelected(employee._id)}
                    onChange={() => handleSelectEmployee(employee)}
                    className="employee-checkbox"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="employee-avatar">
                    {employee.picture ? (
                      <img src={employee.picture} alt={employee.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {employee.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="employee-info">
                    <div className="employee-name">{employee.name}</div>
                    {employee.position && (
                      <div className="employee-position">{employee.position}</div>
                    )}
                    {employee.department && (
                      <div className="employee-department">{employee.department}</div>
                    )}
                  </div>
                  {employee.employmentStatus === "Active" && (
                    <div className="employee-status-badge">Active</div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
