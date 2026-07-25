import React, { useState } from 'react';
import { Bell, Clock } from 'lucide-react';
import LeaveApprovalModal from './LeaveApprovalModal';
import LeaveRequestCard from './LeaveRequestCard';
import LeaveFilters, { FilterValue } from './LeaveFilters';
import { LeaveRequest } from './leaveApprovalHelpers';
import { useLeaveRequestsWithEmployee, usePendingLeave, useApproveLeave, useRejectLeave } from '../../queries';
import { Skeleton } from '../../../ui/skeleton';

interface LeaveApprovalDashboardProps {
  currentUserId: string;
}

function RequestCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-11 h-11 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="h-3.5 w-2/3 mt-4" />
      <div className="flex justify-end gap-2 mt-4">
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
    </div>
  );
}

const LeaveApprovalDashboard: React.FC<LeaveApprovalDashboardProps> = ({ currentUserId }) => {
  const allQuery = useLeaveRequestsWithEmployee();
  const pendingQuery = usePendingLeave();
  const approveLeave = useApproveLeave();
  const rejectLeave = useRejectLeave();

  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<FilterValue>('pending');
  const [searchTerm, setSearchTerm] = useState('');

  const allRequests = allQuery.data || [];
  const pendingCount = (pendingQuery.data || []).length;
  const loading = allQuery.isPending;

  const handleApprove = (leaveId: string) => {
    approveLeave.mutate(leaveId);
  };

  const handleReject = (leaveId: string, _approvedBy: string, rejectionReason: string) => {
    rejectLeave.mutate({ leaveId, rejectionReason });
  };

  const filteredRequests = allRequests
    .filter((r) => filter === 'all' || r.status === filter)
    .filter((r) => {
      const name = r.employeeId?.name || '';
      const type = r.type || '';
      const q = searchTerm.toLowerCase();
      return name.toLowerCase().includes(q) || type.toLowerCase().includes(q);
    });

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
            {pendingQuery.isPending ? (
              <Skeleton className="h-7 w-24 rounded-full" />
            ) : (
              <span className="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 rounded-full text-sm font-medium">
                {pendingCount} Pending
              </span>
            )}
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
        {loading ? (
          <>
            <RequestCardSkeleton />
            <RequestCardSkeleton />
            <RequestCardSkeleton />
          </>
        ) : filteredRequests.length === 0 ? (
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
