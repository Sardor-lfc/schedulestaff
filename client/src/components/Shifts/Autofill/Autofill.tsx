import React from 'react';
import AdvancedCalendarHeader from '../CalendarComponents/AdvancedCalendarHeader';
import AutofillForm from './AutofillForm';
import DraftReview from './DraftReview';
import { useAutofill } from './useAutofill';

interface AutofillProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const Autofill: React.FC<AutofillProps> = ({ activeTab, onTabChange }) => {
  const {
    employees, draft, rows, loading, error, saving, saveResult,
    generate, generateFromForecast, changeEmployee, removeRow, save
  } = useAutofill();

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-[1600px] mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <AdvancedCalendarHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>

      <AutofillForm
        loading={loading}
        error={error}
        onGenerate={generate}
        onGenerateFromForecast={generateFromForecast}
      />

      {draft && (
        <DraftReview
          draft={draft}
          rows={rows}
          employees={employees}
          saving={saving}
          saveResult={saveResult}
          onChangeEmployee={changeEmployee}
          onRemove={removeRow}
          onSave={save}
        />
      )}
    </div>
  );
};

export default Autofill;
