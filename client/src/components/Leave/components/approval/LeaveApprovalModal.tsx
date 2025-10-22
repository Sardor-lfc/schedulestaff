import React, { useState } from 'react';
import { Modal } from '@mui/material';
import { CheckCircle, XCircle, X, Calendar, User, Clock } from 'lucide-react';
import { Button } from '../../../ui/button';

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
}

interface LeaveApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  leaveRequest: LeaveRequest | null;
  currentUserId: string;
  onApprove: (leaveId: string, approvedBy: string) => void;
  onReject: (leaveId: string, approvedBy: string, reason: string) => void;
}

const LeaveApprovalModal: React.FC<LeaveApprovalModalProps> = ({
  isOpen,
  onClose,
  leaveRequest,
  currentUserId,
  onApprove,
  onReject
}) => {
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);

  if (!leaveRequest) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateDays = () => {
    const start = new Date(leaveRequest.startDate);
    const end = new Date(leaveRequest.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const handleApprove = () => {
    onApprove(leaveRequest._id, currentUserId);
    onClose();
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) return;
    onReject(leaveRequest._id, currentUserId, rejectionReason);
    setRejectionReason('');
    setShowRejectForm(false);
    onClose();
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

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      className="flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Leave Request Review</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Employee Info */}
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">{leaveRequest.employeeId?.name || 'Unknown Employee'}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{leaveRequest.employeeId?.position || 'N/A'}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{leaveRequest.employeeId?.email || 'N/A'}</p>
            </div>
          </div>

          {/* Leave Details */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Type</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(leaveRequest.type || 'general')}`}>
                {(leaveRequest.type || 'general').charAt(0).toUpperCase() + (leaveRequest.type || 'general').slice(1)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Duration</span>
              <span className="text-sm text-gray-900 dark:text-white font-medium">{calculateDays()} days</span>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Dates</span>
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(leaveRequest.startDate)} - {formatDate(leaveRequest.endDate)}</span>
              </div>
            </div>

            {leaveRequest.description && (
              <div className="space-y-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</span>
                <p className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                  {leaveRequest.description}
                </p>
              </div>
            )}

            <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
              <Clock className="w-3 h-3" />
              <span>Submitted {formatDate(leaveRequest.createdAt)}</span>
            </div>
          </div>

          {/* Rejection Form */}
          {showRejectForm && (
            <div className="space-y-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <label className="text-sm font-medium text-red-800 dark:text-red-400">
                Reason for rejection *
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a reason for rejecting this leave request..."
                rows={3}
                className="w-full px-3 py-2 border border-red-300 dark:border-red-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 dark:focus:ring-red-400 focus:border-transparent resize-none text-sm"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            {!showRejectForm ? (
              <>
                <Button
                  onClick={handleApprove}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
                <Button
                  onClick={() => setShowRejectForm(true)}
                  variant="outline"
                  className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={handleReject}
                  disabled={!rejectionReason.trim()}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
                >
                  Confirm Rejection
                </Button>
                <Button
                  onClick={() => {
                    setShowRejectForm(false);
                    setRejectionReason('');
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default LeaveApprovalModal;