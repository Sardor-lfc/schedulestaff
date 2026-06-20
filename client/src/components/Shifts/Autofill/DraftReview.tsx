import React from 'react';
import { CheckCircle } from 'lucide-react';
import { Employee } from '../../../types/employee';
import DraftTable from './DraftTable';
import UnfilledList from './UnfilledList';
import { AutofillDraft, DraftAssignment, SaveResult } from './types';

interface DraftReviewProps {
  draft: AutofillDraft;
  rows: DraftAssignment[];
  employees: Employee[];
  saving: boolean;
  saveResult: SaveResult | null;
  onChangeEmployee: (index: number, name: string) => void;
  onRemove: (index: number) => void;
  onSave: () => void;
}

const DraftReview: React.FC<DraftReviewProps> = ({
  draft,
  rows,
  employees,
  saving,
  saveResult,
  onChangeEmployee,
  onRemove,
  onSave
}) => {
  const keepCount = rows.filter(r => r.employee).length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Draft schedule</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {draft.summary.filled} of {draft.summary.slots} slots filled
            {draft.summary.unfilled > 0 && `, ${draft.summary.unfilled} need attention`}.
          </p>
        </div>
        <button
          onClick={onSave}
          disabled={saving || keepCount === 0}
          className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-black hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 disabled:opacity-50"
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : `Confirm & save (${keepCount})`}
        </button>
      </div>

      {saveResult && (
        <div className="rounded-lg bg-gray-50 dark:bg-gray-700/50 p-4 text-sm">
          <p className="text-gray-800 dark:text-gray-200">Created {saveResult.created} shifts.</p>
          {saveResult.failures.length > 0 && (
            <ul className="mt-2 list-disc list-inside text-red-600 dark:text-red-400">
              {saveResult.failures.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
          )}
        </div>
      )}

      <DraftTable rows={rows} employees={employees} onChangeEmployee={onChangeEmployee} onRemove={onRemove} />

      <UnfilledList slots={draft.unfilled} />
    </div>
  );
};

export default DraftReview;
