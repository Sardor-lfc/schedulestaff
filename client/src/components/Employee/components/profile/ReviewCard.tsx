import React from 'react';
import { Calendar, User, Award, Target, AlertCircle, X } from 'lucide-react';
import { Button } from '../../../ui/button';
import { PerformanceReview } from '../../../../types/employee';
import { getRating, formatReviewDate } from './performanceHelpers';

interface Props {
  review: PerformanceReview;
  readOnly: boolean;
  onRemove: () => void;
}

const ReviewCard = ({ review, readOnly, onRemove }: Props) => {
  const rating = getRating(review.overallRating);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className={`text-2xl font-bold ${rating.color}`}>
            {review.overallRating.toFixed(1)}
          </div>
          <div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{formatReviewDate(review.reviewDate)}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>Reviewed by {review.reviewer}</span>
            </div>
          </div>
        </div>
        {!readOnly && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onRemove}
            className="text-red-600 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {review.achievements.length > 0 && (
          <div>
            <h5 className="font-medium text-green-800 mb-2 flex items-center">
              <Award className="w-4 h-4 mr-1" />
              Achievements
            </h5>
            <ul className="text-sm text-gray-600 space-y-1">
              {review.achievements.map((a, i) => <li key={i}>• {a}</li>)}
            </ul>
          </div>
        )}

        {review.goals.length > 0 && (
          <div>
            <h5 className="font-medium text-blue-800 mb-2 flex items-center">
              <Target className="w-4 h-4 mr-1" />
              Goals
            </h5>
            <ul className="text-sm text-gray-600 space-y-1">
              {review.goals.map((g, i) => <li key={i}>• {g}</li>)}
            </ul>
          </div>
        )}

        {review.areasForImprovement.length > 0 && (
          <div>
            <h5 className="font-medium text-orange-800 mb-2 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1" />
              Areas for Improvement
            </h5>
            <ul className="text-sm text-gray-600 space-y-1">
              {review.areasForImprovement.map((a, i) => <li key={i}>• {a}</li>)}
            </ul>
          </div>
        )}
      </div>

      {review.nextReviewDate && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="text-sm text-gray-600">
            <Calendar className="w-4 h-4 inline mr-1" />
            Next review scheduled: {formatReviewDate(review.nextReviewDate)}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewCard;
