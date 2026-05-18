import React from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from '../../../ui/button';
import {
  LeaveRequest,
  formatLeaveDate,
  calculateDays,
  getStatusColor,
  getTypeColor
} from './leaveApprovalHelpers';

interface Props {
  request: LeaveRequest;
  onReview: () => void;
  onQuickApprove: () => void;
}

const LeaveRequestCard = ({ request, onReview, onQuickApprove }: Props) => {
  const status = request.status || 'pending';
  const type = request.type || 'general';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-3">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {request.employeeId?.name || 'Unknown Employee'}
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(type)}`}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div>
              <span className="font-medium">Position:</span> {request.employeeId?.position || 'N/A'}
            </div>
            <div>
              <span className="font-medium">Dates:</span> {formatLeaveDate(request.startDate)} - {formatLeaveDate(request.endDate)}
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
              <Button onClick={onReview} size="sm" className="bg-blue-600 hover:bg-blue-700">
                Review
              </Button>
              <Button onClick={onQuickApprove} size="sm" className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="w-4 h-4 mr-1" />
                Quick Approve
              </Button>
            </>
          ) : (
            <Button onClick={onReview} size="sm" variant="outline">
              View Details
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestCard;
