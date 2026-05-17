import React from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '../../../ui/button';
import { PerformanceReview } from '../../../../types/employee';
import { LIST_FIELDS, ListFieldKey, getRating } from './performanceHelpers';

interface Props {
  newReview: Partial<PerformanceReview>;
  onChange: (review: Partial<PerformanceReview>) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

const AddReviewForm = ({ newReview, onChange, onCancel, onSubmit }: Props) => {
  const addListItem = (field: ListFieldKey) => {
    onChange({ ...newReview, [field]: [...(newReview[field] || []), ''] });
  };

  const updateListItem = (field: ListFieldKey, index: number, value: string) => {
    onChange({
      ...newReview,
      [field]: newReview[field]?.map((item, i) => (i === index ? value : item)) || []
    });
  };

  const removeListItem = (field: ListFieldKey, index: number) => {
    onChange({
      ...newReview,
      [field]: newReview[field]?.filter((_, i) => i !== index) || []
    });
  };

  return (
    <div className="bg-gray-50 p-6 rounded-lg border">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Review Date</label>
          <input
            type="date"
            value={newReview.reviewDate ? new Date(newReview.reviewDate).toISOString().split('T')[0] : ''}
            onChange={(e) => onChange({ ...newReview, reviewDate: new Date(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Reviewer</label>
          <input
            type="text"
            value={newReview.reviewer}
            onChange={(e) => onChange({ ...newReview, reviewer: e.target.value })}
            placeholder="Manager or reviewer name"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Overall Rating (1-5)</label>
          <select
            value={newReview.overallRating}
            onChange={(e) => onChange({ ...newReview, overallRating: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          >
            {[1, 2, 3, 4, 5].map(r => (
              <option key={r} value={r}>{r} - {getRating(r).label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Next Review Date</label>
          <input
            type="date"
            value={newReview.nextReviewDate ? new Date(newReview.nextReviewDate).toISOString().split('T')[0] : ''}
            onChange={(e) => onChange({
              ...newReview,
              nextReviewDate: e.target.value ? new Date(e.target.value) : undefined
            })}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
      </div>

      {LIST_FIELDS.map(({ key, label, singular }) => (
        <div key={key} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
          {(newReview[key] || []).map((item, index) => (
            <div key={index} className="flex items-center space-x-2 mb-2">
              <input
                type="text"
                value={item}
                onChange={(e) => updateListItem(key, index, e.target.value)}
                placeholder={`Add ${singular.toLowerCase()}`}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
              />
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeListItem(key, index)}
                className="text-red-600 hover:text-red-700"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() => addListItem(key)}
            className="mt-2"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add {singular}
          </Button>
        </div>
      ))}

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button size="sm" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button size="sm" onClick={onSubmit} disabled={!newReview.reviewer}>Add Review</Button>
      </div>
    </div>
  );
};

export default AddReviewForm;
