import { PerformanceReview } from '../../../../types/employee';

export const RATING_MAP: { min: number; color: string; label: string }[] = [
  { min: 4.5, color: 'text-green-600', label: 'Excellent' },
  { min: 3.5, color: 'text-blue-600', label: 'Good' },
  { min: 2.5, color: 'text-yellow-600', label: 'Satisfactory' },
  { min: 1.5, color: 'text-red-600', label: 'Needs Improvement' },
  { min: 0, color: 'text-red-600', label: 'Poor' },
];

export const getRating = (rating: number) =>
  RATING_MAP.find(r => rating >= r.min) || RATING_MAP[RATING_MAP.length - 1];

export const EMPTY_REVIEW: Partial<PerformanceReview> = {
  reviewDate: new Date(),
  reviewer: '',
  overallRating: 5,
  goals: [''],
  achievements: [''],
  areasForImprovement: ['']
};

export const LIST_FIELDS = [
  { key: 'goals' as const, label: 'Goals', singular: 'Goal' },
  { key: 'achievements' as const, label: 'Achievements', singular: 'Achievement' },
  { key: 'areasForImprovement' as const, label: 'Areas for Improvement', singular: 'Area' },
];

export type ListFieldKey = 'goals' | 'achievements' | 'areasForImprovement';

export const formatReviewDate = (date: Date) => new Date(date).toLocaleDateString();
