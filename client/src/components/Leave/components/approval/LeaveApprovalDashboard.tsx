import React, { useState, useEffect } from 'react';
import { Bell, Clock } from 'lucide-react';
import LeaveApprovalModal from './LeaveApprovalModal';
import LeaveRequestCard from './LeaveRequestCard';
import LeaveFilters, { FilterValue } from './LeaveFilters';
import { LeaveRequest } from './leaveApprovalHelpers';

interface LeaveApprovalDashboardProps {
  currentUserId: string;
}

const LeaveApprovalDashboard: React.FC<LeaveApprovalDashboardProps> = ({ currentUserId }) => {
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);
  const [allRequests, setAllRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<FilterValue>('pending');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      const [pendingResponse, allResponse] = await Promise.all([
        fetch(`${process.env.REACT_APP_SERVER_URL}/leave/pending`, { credentials: 'include' }),
        fetch(`${process.env.REACT_APP_SERVER_URL}/leave`, { credentials: 'include' })
      ]);

      if (!pendingResponse.ok || !allResponse.ok) {
        console.error('API error:', pendingResponse.status, allResponse.status);
        setPendingRequests([]);
        setAllRequests([]);
        return;
      }

      const pendingData = await pendingResponse.json();
      const allData = await allResponse.json();

      setPendingRequests(Array.isArray(pendingData) ? pendingData : []);
      setAllRequests(Array.isArray(allData) ? allData : []);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      setPendingRequests([]);
      setAllRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const handleApprove = async (leaveId: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/approve/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({}),
      });

      if (response.ok) {
        await fetchLeaveRequests();
      } else {
        console.error('Failed to approve leave:', response.status, await response.text());
      }
    } catch (error) {
      console.error('Error approving leave request:', error);
    }
  };

  const handleReject = async (leaveId: string, _approvedBy: string, rejectionReason: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/reject/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ rejectionReason }),
      });

      if (response.ok) {
        await fetchLeaveRequests();
      } else {
        console.error('Failed to reject leave:', response.status, await response.text());
      }
    } catch (error) {
      console.error('Error rejecting leave request:', error);
    }
  };

  const filteredRequests = allRequests
    .filter(r => filter === 'all' || r.status === filter)
    .filter(r => {
      const name = r.employeeId?.name || '';
      const type = r.type || '';
      const q = searchTerm.toLowerCase();
      return name.toLowerCase().includes(q) || type.toLowerCase().includes(q);
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* header card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Leave Approvals</h2>
              <p className="text-gray-600 dark:text-gray-400">Review and manage leave requests</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 rounded-full text-sm font-medium">
              {pendingRequests.length} Pending
            </span>
          </div>
        </div>

        <LeaveFilters
          search={searchTerm}
          onSearchChange={setSearchTerm}
          filter={filter}
          onFilterChange={setFilter}
        />
      </div>

      {/* request list */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700">
            <Clock className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No leave requests found</h3>
            <p className="text-gray-600 dark:text-gray-400">
              {filter === 'pending'
                ? 'All caught up! No pending requests to review.'
                : 'No requests match your current filter.'}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <LeaveRequestCard
              key={request._id}
              request={request}
              onReview={() => {
                setSelectedRequest(request);
                setShowModal(true);
              }}
              onQuickApprove={() => handleApprove(request._id)}
            />
          ))
        )}
      </div>

      <LeaveApprovalModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        leaveRequest={selectedRequest}
        currentUserId={currentUserId}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};

export default LeaveApprovalDashboard;
