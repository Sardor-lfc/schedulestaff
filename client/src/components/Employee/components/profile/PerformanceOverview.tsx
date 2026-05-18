import React from 'react';
import { TrendingUp } from 'lucide-react';
import { PerformanceReview } from '../../../../types/employee';
import { getRating, formatReviewDate } from './performanceHelpers';

interface Props {
  reviews: PerformanceReview[];
  currentRating: number;
}

const PerformanceOverview = ({ reviews, currentRating }: Props) => {
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length
    : 0;
  const rating = getRating(currentRating);

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border">
      <h3 className="text-lg font-medium text-gray-900 flex items-center mb-4">
        <TrendingUp className="w-5 h-5 mr-2" />
        Performance Overview
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center">
          <div className={`text-3xl font-bold ${rating.color}`}>
            {currentRating.toFixed(1)}
          </div>
          <div className="text-sm text-gray-600">Current Rating</div>
          <div className={`text-sm font-medium ${rating.color}`}>{rating.label}</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-700">{averageRating.toFixed(1)}</div>
          <div className="text-sm text-gray-600">Average Rating</div>
          <div className="text-sm text-gray-500">
            {reviews.length} review{reviews.length !== 1 ? 's' : ''}
          </div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-700">{reviews.length}</div>
          <div className="text-sm text-gray-600">Total Reviews</div>
          {reviews.length > 0 && (
            <div className="text-sm text-gray-500">
              Last: {formatReviewDate(reviews[reviews.length - 1].reviewDate)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PerformanceOverview;
