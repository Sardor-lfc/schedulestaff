import React, { useState, useEffect } from "react";
import { trpcClient } from "../../utils/trpcClient";
import { useUserContext } from "../../UserContext";
import { can } from "../../utils/permissions";

const chatClient = (trpcClient as any).chat;

// same room id ChatPage builds, so counts match the open chat
function dmRoomId(a: string, b: string): string {
  const ids = [a, b].sort();
  return `dm-${ids[0]}-${ids[1]}`;
}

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

export function EmployeeSelector({ onSelectEmployee, onSelectAll, currentUserId, isAllSelected }: EmployeeSelectorProps) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [unreadByRoom, setUnreadByRoom] = useState<Record<string, number>>({});

  const userContext = useUserContext();
  const canBroadcast = can(userContext?.userInfo?.role, "chat.broadcast");

  // poll unread counts so each row can show a badge
  useEffect(() => {
    if (employees.length === 0) return;
    let active = true;

    const roomIds = employees.map((emp) => dmRoomId(currentUserId, emp._id));

    const fetchCounts = async () => {
      try {
        const counts = await chatClient.getUnreadCounts.query({ roomIds });
        if (active) setUnreadByRoom(counts || {});
      } catch {
        // ignore, badges just skip this round
      }
    };

    fetchCounts();
    const timer = setInterval(fetchCounts, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [employees, currentUserId]);

  useEffect(() => {
    async function fetchEmployees() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/employees`, {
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

  const handleSelectEmployee = (employee: Employee) => {
    if (selectedEmployee?._id === employee._id) {
      setSelectedEmployee(null);
      onSelectEmployee(null);
    } else {
      setSelectedEmployee(employee);
      onSelectEmployee(employee);
    }
  };

  const handleSelectAllChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    onSelectAll(checked);
    if (checked) {
      setSelectedEmployee(null);
    }
  };

  const isEmployeeSelected = (employeeId: string): boolean => {
    return selectedEmployee !== null && selectedEmployee._id === employeeId;
  };

  if (isLoading) {
    return <div className="p-5 text-center text-gray-500 dark:text-gray-400">Loading employees...</div>;
  }

  if (error) {
    return <div className="p-5 text-center text-red-500 dark:text-red-400">{error}</div>;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 mb-5 max-h-[calc(100vh-120px)] overflow-y-auto">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Select Employee to Chat</h3>
      </div>

      {/* broadcast is manager/admin only */}
      {!selectedEmployee && canBroadcast && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 cursor-pointer">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={handleSelectAllChange}
              className="w-5 h-5 rounded accent-blue-600"
            />
            <span className="flex flex-col gap-0.5">
              <strong className="text-sm text-gray-900 dark:text-white">Broadcast to All Employees</strong>
              <small className="text-xs text-gray-500 dark:text-gray-400">Send message to everyone at once</small>
            </span>
          </label>
        </div>
      )}

      {isAllSelected && (
        <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 mb-4">
          <div className="w-12 h-12 flex items-center justify-center text-2xl bg-blue-100 dark:bg-blue-800/30 rounded-full flex-shrink-0">
            📢
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white">Broadcasting to All Employees</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{employees.length} employees will receive your message</p>
          </div>
        </div>
      )}

      {!isAllSelected && (
        <>
          <input
            type="text"
            className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm mb-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <div className="max-h-[300px] overflow-y-auto flex flex-col gap-2 custom-scrollbar">
            {filteredEmployees.length === 0 ? (
              <div className="p-5 text-center text-gray-500 dark:text-gray-400">No employees found</div>
            ) : (
              filteredEmployees.map((employee) => (
                <div
                  key={employee._id}
                  className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
                  onClick={() => handleSelectEmployee(employee)}
                >
                  <input
                    type="checkbox"
                    checked={isEmployeeSelected(employee._id)}
                    onChange={() => handleSelectEmployee(employee)}
                    className="w-4.5 h-4.5 rounded accent-blue-600 flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-600">
                    {employee.picture ? (
                      <img src={employee.picture} alt={employee.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white text-lg font-semibold">
                        {employee.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-gray-900 dark:text-white">{employee.name}</div>
                    {employee.position && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">{employee.position}</div>
                    )}
                    {employee.department && (
                      <div className="text-xs text-gray-400 dark:text-gray-500">{employee.department}</div>
                    )}
                  </div>
                  {(unreadByRoom[dmRoomId(currentUserId, employee._id)] || 0) > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 flex items-center justify-center bg-red-500 text-white rounded-full text-xs font-bold flex-shrink-0">
                      {unreadByRoom[dmRoomId(currentUserId, employee._id)] > 9
                        ? "9+"
                        : unreadByRoom[dmRoomId(currentUserId, employee._id)]}
                    </span>
                  )}
                  {employee.employmentStatus === "Active" && (
                    <span className="px-2 py-1 bg-green-500 text-white rounded-full text-xs font-medium">Active</span>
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
