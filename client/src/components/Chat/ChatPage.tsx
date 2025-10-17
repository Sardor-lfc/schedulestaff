import React, { useState } from "react";
import { Chat } from "./Chat";
import { EmployeeSelector } from "./EmployeeSelector";
import { useUserContext } from "../../UserContext";
import { MessageSquare, Users } from "lucide-react";

// Employee interface
interface Employee {
  _id: string;
  name: string;
  position?: string;
  department?: string;
  email?: string;
  picture?: string;
}

/**
 * ChatPage - Employee Direct Messaging Interface
 *
 * Professional messaging interface with modern design
 */
export default function ChatPage() {
  const context = useUserContext();
  const currentUserId = context?.userInfo?.id || "guest";

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isAllSelected, setIsAllSelected] = useState<boolean>(false);
  const [roomId, setRoomId] = useState<string>("general");

  // Handle employee selection
  const handleSelectEmployee = (employee: Employee | null) => {
    setSelectedEmployee(employee);
    setIsAllSelected(false);

    if (employee) {
      const ids = [currentUserId, employee._id].sort();
      const dmRoomId = `dm-${ids[0]}-${ids[1]}`;
      setRoomId(dmRoomId);
    } else {
      setRoomId("general");
    }
  };

  // Handle "Select All" for broadcast
  const handleSelectAll = (selectAll: boolean) => {
    setIsAllSelected(selectAll);
    if (selectAll) {
      setSelectedEmployee(null);
      setRoomId("broadcast-all");
    } else {
      setRoomId("general");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="container mx-auto px-4 py-6 pt-20 max-w-7xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/20">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                Team Chat
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Connect and collaborate with your team
              </p>
            </div>
          </div>
        </div>

        {/* Main Chat Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-180px)]">
          {/* Employee Selector Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <EmployeeSelector
              onSelectEmployee={handleSelectEmployee}
              onSelectAll={handleSelectAll}
              currentUserId={currentUserId}
              isAllSelected={isAllSelected}
            />
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-8 xl:col-span-9">
            {isAllSelected ? (
              <div className="flex flex-col h-full">
                {/* Broadcast Header */}
                <div className="mb-4 p-4 bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 rounded-2xl shadow-xl shadow-purple-500/20">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                      <Users className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        Broadcasting to All Employees
                      </h3>
                      <p className="text-sm text-purple-100">
                        Your message will reach everyone in the company
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <Chat
                    roomId={roomId}
                    currentUserId={currentUserId}
                    isBroadcast={true}
                    employeeName="All Employees"
                  />
                </div>
              </div>
            ) : selectedEmployee ? (
              <div className="flex flex-col h-full">
                {/* Chat Header */}
                <div className="mb-4 p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {selectedEmployee.picture ? (
                        <img
                          src={selectedEmployee.picture}
                          alt={selectedEmployee.name}
                          className="w-12 h-12 rounded-full object-cover ring-2 ring-blue-500"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center ring-2 ring-blue-500">
                          <span className="text-xl font-bold text-white">
                            {selectedEmployee.name?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-slate-800"></div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {selectedEmployee.name}
                      </h3>
                      {selectedEmployee.position && (
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {selectedEmployee.position}
                          {selectedEmployee.department && ` • ${selectedEmployee.department}`}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <Chat
                    roomId={roomId}
                    currentUserId={currentUserId}
                    isBroadcast={false}
                    employeeName={selectedEmployee.name}
                  />
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600">
                <div className="text-center p-8">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 flex items-center justify-center">
                    <Users className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Start a Conversation
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                    Select an employee from the list to begin chatting, or broadcast a message to everyone
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
