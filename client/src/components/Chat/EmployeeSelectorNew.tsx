import React, { useState, useEffect } from "react";
import { Search, Users, CheckCircle2, Circle, Loader2, AlertCircle } from "lucide-react";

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
 * EmployeeSelector Component - Modern professional design
 */
export function EmployeeSelector({
  onSelectEmployee,
  onSelectAll,
  currentUserId,
  isAllSelected
}: EmployeeSelectorProps) {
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
    if (selectedEmployee?._id === employee._id) {
      setSelectedEmployee(null);
      onSelectEmployee(null);
    } else {
      setSelectedEmployee(employee);
      onSelectEmployee(employee);
    }
  };

  // Handle "Select All" checkbox
  const handleSelectAllChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    onSelectAll(checked);
    if (checked) {
      setSelectedEmployee(null);
    }
  };

  // Check if an employee is selected
  const isEmployeeSelected = (employeeId: string): boolean => {
    return selectedEmployee !== null && selectedEmployee._id === employeeId;
  };

  if (isLoading) {
    return (
      <div className="h-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-3" />
          <p className="text-slate-600 dark:text-slate-400 font-medium">Loading team members...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-red-200 dark:border-red-800 p-8 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
          <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          Team Members
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {employees.length} {employees.length === 1 ? 'member' : 'members'} available
        </p>
      </div>

      {/* Broadcast Checkbox */}
      {!selectedEmployee && (
        <div className="px-4 pt-4">
          <label className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 cursor-pointer hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={handleSelectAllChange}
              className="w-5 h-5 rounded border-white/30 bg-white/20 text-white focus:ring-2 focus:ring-white/50 focus:ring-offset-0 cursor-pointer"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-white" />
                <span className="font-semibold text-white">Broadcast to All</span>
              </div>
              <p className="text-xs text-purple-100 mt-0.5">
                Send message to everyone
              </p>
            </div>
          </label>
        </div>
      )}

      {/* Broadcast Mode Display */}
      {isAllSelected && (
        <div className="px-4 pt-4">
          <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-white">Broadcasting</h4>
                <p className="text-sm text-purple-100">{employees.length} recipients</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Input */}
      {!isAllSelected && (
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
      )}

      {/* Employee List */}
      {!isAllSelected && (
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          {filteredEmployees.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">No team members found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredEmployees.map((employee) => (
                <div
                  key={employee._id}
                  onClick={() => handleSelectEmployee(employee)}
                  className={`group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                    isEmployeeSelected(employee._id)
                      ? 'bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-500 shadow-md'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  {/* Checkbox */}
                  <div className="flex-shrink-0">
                    {isEmployeeSelected(employee._id) ? (
                      <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-500" />
                    )}
                  </div>

                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    {employee.picture ? (
                      <img
                        src={employee.picture}
                        alt={employee.name}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center ring-2 ring-slate-200 dark:ring-slate-700">
                        <span className="text-sm font-bold text-white">
                          {employee.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    {employee.employmentStatus === "Active" && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-800"></div>
                    )}
                  </div>

                  {/* Employee Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {employee.name}
                    </p>
                    {employee.position && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                        {employee.position}
                        {employee.department && ` • ${employee.department}`}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
