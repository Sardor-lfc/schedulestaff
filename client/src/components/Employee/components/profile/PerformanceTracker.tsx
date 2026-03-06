import React, { useState } from 'react';
import { PerformanceReview } from '../../../../types/employee';
import { Plus, X, TrendingUp, Calendar, User, Target, Award, AlertCircle } from 'lucide-react';
import { Button } from '../../../ui/button';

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
  const [newReview, setNewReview] = useState<Partial<PerformanceReview>>({
    reviewDate: new Date(),
    reviewer: '',
    overallRating: 5,
    goals: [''],
    achievements: [''],
    areasForImprovement: ['']
  });

  const handleAddReview = () => {
    if (newReview.reviewer && newReview.overallRating) {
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

      const updatedReviews = [...performanceReviews, review];
      onReviewsChange(updatedReviews);

      onRatingChange(review.overallRating);

      setNewReview({
        reviewDate: new Date(),
        reviewer: '',
        overallRating: 5,
        goals: [''],
        achievements: [''],
        areasForImprovement: ['']
      });
      setIsAdding(false);
    }
  };

  const handleRemoveReview = (reviewId: string) => {
    const updatedReviews = performanceReviews.filter(review => review._id !== reviewId);
    onReviewsChange(updatedReviews);

    if (updatedReviews.length > 0) {
      const latestReview = [...updatedReviews].sort((a, b) =>
        new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime()
      )[0];
      onRatingChange(latestReview.overallRating);
    } else {
      onRatingChange(0);
    }
  };

  const addListItem = (field: 'goals' | 'achievements' | 'areasForImprovement') => {
    setNewReview(prev => ({
      ...prev,
      [field]: [...(prev[field] || []), '']
    }));
  };

  const updateListItem = (field: 'goals' | 'achievements' | 'areasForImprovement', index: number, value: string) => {
    setNewReview(prev => ({
      ...prev,
      [field]: prev[field]?.map((item, i) => i === index ? value : item) || []
    }));
  };

  const removeListItem = (field: 'goals' | 'achievements' | 'areasForImprovement', index: number) => {
    setNewReview(prev => ({
      ...prev,
      [field]: prev[field]?.filter((_, i) => i !== index) || []
    }));
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'text-green-600';
    if (rating >= 3.5) return 'text-blue-600';
    if (rating >= 2.5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRatingLabel = (rating: number) => {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 3.5) return 'Good';
    if (rating >= 2.5) return 'Satisfactory';
    if (rating >= 1.5) return 'Needs Improvement';
    return 'Poor';
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString();
  };

  const averageRating = performanceReviews.length > 0
    ? performanceReviews.reduce((sum, review) => sum + review.overallRating, 0) / performanceReviews.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Performance Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border">
        <h3 className="text-lg font-medium text-gray-900 flex items-center mb-4">
          <TrendingUp className="w-5 h-5 mr-2" />
          Performance Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className={`text-3xl font-bold ${getRatingColor(currentRating)}`}>
              {currentRating.toFixed(1)}
            </div>
            <div className="text-sm text-gray-600">Current Rating</div>
            <div className={`text-sm font-medium ${getRatingColor(currentRating)}`}>
              {getRatingLabel(currentRating)}
            </div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-700">
              {averageRating.toFixed(1)}
            </div>
            <div className="text-sm text-gray-600">Average Rating</div>
            <div className="text-sm text-gray-500">
              {performanceReviews.length} review{performanceReviews.length !== 1 ? 's' : ''}
            </div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-700">
              {performanceReviews.length}
            </div>
            <div className="text-sm text-gray-600">Total Reviews</div>
            {performanceReviews.length > 0 && (
              <div className="text-sm text-gray-500">
                Last: {formatDate(performanceReviews[performanceReviews.length - 1].reviewDate)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Management */}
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
          <div className="bg-gray-50 p-6 rounded-lg border">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Review Date
                </label>
                <input
                  type="date"
                  value={newReview.reviewDate ? new Date(newReview.reviewDate).toISOString().split('T')[0] : ''}
                  onChange={(e) => setNewReview({ ...newReview, reviewDate: new Date(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reviewer
                </label>
                <input
                  type="text"
                  value={newReview.reviewer}
                  onChange={(e) => setNewReview({ ...newReview, reviewer: e.target.value })}
                  placeholder="Manager or reviewer name"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Overall Rating (1-5)
                </label>
                <select
                  value={newReview.overallRating}
                  onChange={(e) => setNewReview({ ...newReview, overallRating: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                >
                  {[1, 2, 3, 4, 5].map(rating => (
                    <option key={rating} value={rating}>
                      {rating} - {getRatingLabel(rating)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Next Review Date
                </label>
                <input
                  type="date"
                  value={newReview.nextReviewDate ? new Date(newReview.nextReviewDate).toISOString().split('T')[0] : ''}
                  onChange={(e) => setNewReview({ ...newReview, nextReviewDate: e.target.value ? new Date(e.target.value) : undefined })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                />
              </div>
            </div>

            {/* Dynamic lists */}
            {(['goals', 'achievements', 'areasForImprovement'] as const).map((field) => (
              <div key={field} className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field === 'goals' ? 'Goals' : field === 'achievements' ? 'Achievements' : 'Areas for Improvement'}
                </label>
                {(newReview[field] || []).map((item, index) => (
                  <div key={index} className="flex items-center space-x-2 mb-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => updateListItem(field, index, e.target.value)}
                      placeholder={`Add ${field === 'goals' ? 'goal' : field === 'achievements' ? 'achievement' : 'area for improvement'}`}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeListItem(field, index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addListItem(field)}
                  className="mt-2"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add {field === 'goals' ? 'Goal' : field === 'achievements' ? 'Achievement' : 'Area'}
                </Button>
              </div>
            ))}

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsAdding(false);
                  setNewReview({
                    reviewDate: new Date(),
                    reviewer: '',
                    overallRating: 5,
                    goals: [''],
                    achievements: [''],
                    areasForImprovement: ['']
                  });
                }}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAddReview}
                disabled={!newReview.reviewer}
              >
                Add Review
              </Button>
            </div>
          </div>
        )}

        {/* Reviews List */}
        <div className="space-y-4">
          {[...performanceReviews]
            .sort((a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime())
            .map((review) => (
              <div key={review._id} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className={`text-2xl font-bold ${getRatingColor(review.overallRating)}`}>
                      {review.overallRating.toFixed(1)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(review.reviewDate)}</span>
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
                      onClick={() => handleRemoveReview(review._id!)}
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
                        {review.achievements.map((achievement, index) => (
                          <li key={index}>• {achievement}</li>
                        ))}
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
                        {review.goals.map((goal, index) => (
                          <li key={index}>• {goal}</li>
                        ))}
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
                        {review.areasForImprovement.map((area, index) => (
                          <li key={index}>• {area}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {review.nextReviewDate && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="text-sm text-gray-600">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Next review scheduled: {formatDate(review.nextReviewDate)}
                    </div>
                  </div>
                )}
              </div>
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