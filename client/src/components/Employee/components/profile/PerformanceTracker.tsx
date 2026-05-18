import React, { useState } from 'react';
import { Award, Plus, TrendingUp } from 'lucide-react';
import { Button } from '../../../ui/button';
import { PerformanceReview } from '../../../../types/employee';
import PerformanceOverview from './PerformanceOverview';
import AddReviewForm from './AddReviewForm';
import ReviewCard from './ReviewCard';
import { EMPTY_REVIEW } from './performanceHelpers';

interface PerformanceTrackerProps {
  performanceReviews: PerformanceReview[];
  currentRating?: number;
  onReviewsChange: (reviews: PerformanceReview[]) => void;
  onRatingChange: (rating: number) => void;
  readOnly?: boolean;
}

export const PerformanceTracker: React.FC<PerformanceTrackerProps> = ({
  performanceReviews,
  currentRating = 0,
  onReviewsChange,
  onRatingChange,
  readOnly = false
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newReview, setNewReview] = useState<Partial<PerformanceReview>>({ ...EMPTY_REVIEW });

  const handleAddReview = () => {
    if (!newReview.reviewer || !newReview.overallRating) return;

    const review: PerformanceReview = {
      _id: Date.now().toString(),
      reviewDate: new Date(newReview.reviewDate!),
      reviewer: newReview.reviewer,
      overallRating: newReview.overallRating,
      goals: newReview.goals?.filter(g => g.trim()) || [],
      achievements: newReview.achievements?.filter(a => a.trim()) || [],
      areasForImprovement: newReview.areasForImprovement?.filter(a => a.trim()) || [],
      nextReviewDate: newReview.nextReviewDate ? new Date(newReview.nextReviewDate) : undefined
    };

    onReviewsChange([...performanceReviews, review]);
    onRatingChange(review.overallRating);

    setNewReview({ ...EMPTY_REVIEW });
    setIsAdding(false);
  };

  const handleRemoveReview = (reviewId: string) => {
    const updated = performanceReviews.filter(r => r._id !== reviewId);
    onReviewsChange(updated);

    if (updated.length > 0) {
      const latest = [...updated].sort(
        (a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime()
      )[0];
      onRatingChange(latest.overallRating);
    } else {
      onRatingChange(0);
    }
  };

  const sortedReviews = [...performanceReviews].sort(
    (a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime()
  );

  return (
    <div className="space-y-6">
      <PerformanceOverview reviews={performanceReviews} currentRating={currentRating} />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Award className="w-5 h-5 mr-2" />
            Performance Reviews
          </h3>
          {!readOnly && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsAdding(true)}
              disabled={isAdding}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Review
            </Button>
          )}
        </div>

        {isAdding && (
          <AddReviewForm
            newReview={newReview}
            onChange={setNewReview}
            onCancel={() => {
              setIsAdding(false);
              setNewReview({ ...EMPTY_REVIEW });
            }}
            onSubmit={handleAddReview}
          />
        )}

        <div className="space-y-4">
          {sortedReviews.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              readOnly={readOnly}
              onRemove={() => handleRemoveReview(review._id!)}
            />
          ))}

          {performanceReviews.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p>No performance reviews yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
