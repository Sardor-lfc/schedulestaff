import React, { useState, useEffect } from 'react';
import { Bell, Clock, CheckCircle, XCircle, Filter, Search } from 'lucide-react';
import { Button } from '../../../ui/button';
import LeaveApprovalModal from './LeaveApprovalModal';

interface LeaveRequest {
  _id: string;
  employeeId: {
    _id: string;
    name: string;
    position: string;
    email: string;
  };
  startDate: string;
  endDate: string;
  type: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

interface LeaveApprovalDashboardProps {
  currentUserId: string;
}

const LeaveApprovalDashboard: React.FC<LeaveApprovalDashboardProps> = ({ currentUserId }) => {
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([]);
  const [allRequests, setAllRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchLeaveRequests();
  }, []);

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      const [pendingResponse, allResponse] = await Promise.all([
        fetch(`${process.env.REACT_APP_SERVER_URL}/leave/pending`, {
          credentials: 'include'
        }),
        fetch(`${process.env.REACT_APP_SERVER_URL}/leave`, {
          credentials: 'include'
        })
      ]);

      // Check if responses are ok before parsing
      if (!pendingResponse.ok || !allResponse.ok) {
        console.error('API error:', pendingResponse.status, allResponse.status);
        setPendingRequests([]);
        setAllRequests([]);
        return;
      }

      const pendingData = await pendingResponse.json();
      const allData = await allResponse.json();

      // Make sure we got arrays back, not error objects
      setPendingRequests(Array.isArray(pendingData) ? pendingData : []);
      setAllRequests(Array.isArray(allData) ? allData : []);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
      // Set to empty arrays on error to prevent filter crashes
      setPendingRequests([]);
      setAllRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (leaveId: string, approvedBy: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/approve/${leaveId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        // Don't send approvedBy if it's a fake ID - let the backend handle it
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

  const handleReject = async (leaveId: string, approvedBy: string, rejectionReason: string) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/leave/reject/${leaveId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        // Don't send approvedBy if it's a fake ID - just send the reason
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'approved': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'vacation': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'sick': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'personal': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'emergency': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const filteredRequests = allRequests
    .filter(request => {
      if (filter === 'pending') return request.status === 'pending';
      if (filter === 'approved') return request.status === 'approved';
      if (filter === 'rejected') return request.status === 'rejected';
      return true;
    })
    .filter(request => {
      const employeeName = request.employeeId?.name || '';
      const leaveType = request.type || '';
      return employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
             leaveType.toLowerCase().includes(searchTerm.toLowerCase());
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
      {/* Header */}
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

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by employee name or leave type..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
            />
          </div>
          <div className="flex space-x-2">
            {['all', 'pending', 'approved', 'rejected'].map((filterOption) => (
              <button
                key={filterOption}
                onClick={() => setFilter(filterOption as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === filterOption
                    ? 'bg-blue-600 dark:bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leave Requests */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-200 dark:border-gray-700">
            <Clock className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No leave requests found</h3>
            <p className="text-gray-600 dark:text-gray-400">
              {filter === 'pending' ? 'All caught up! No pending requests to review.' : 'No requests match your current filter.'}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div
              key={request._id}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {request.employeeId?.name || 'Unknown Employee'}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status || 'pending')}`}>
                      {(request.status || 'pending').charAt(0).toUpperCase() + (request.status || 'pending').slice(1)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(request.type || 'general')}`}>
                      {(request.type || 'general').charAt(0).toUpperCase() + (request.type || 'general').slice(1)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <div>
                      <span className="font-medium">Position:</span> {request.employeeId?.position || 'N/A'}
                    </div>
                    <div>
                      <span className="font-medium">Dates:</span> {formatDate(request.startDate)} - {formatDate(request.endDate)}
                    </div>
                    <div>
                      <span className="font-medium">Duration:</span> {calculateDays(request.startDate, request.endDate)} days
                    </div>
                  </div>

                  {request.description && (
                    <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                      {request.description}
                    </p>
                  )}

                  {request.rejectionReason && (
                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <span className="text-sm font-medium text-red-800 dark:text-red-400">Rejection Reason:</span>
                      <p className="text-sm text-red-700 dark:text-red-300 mt-1">{request.rejectionReason}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col space-y-2 ml-6">
                  {request.status === 'pending' ? (
                    <>
                      <Button
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowModal(true);
                        }}
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Review
                      </Button>
                      <Button
                        onClick={() => handleApprove(request._id, currentUserId)}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Quick Approve
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => {
                        setSelectedRequest(request);
                        setShowModal(true);
                      }}
                      size="sm"
                      variant="outline"
                    >
                      View Details
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Approval Modal */}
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