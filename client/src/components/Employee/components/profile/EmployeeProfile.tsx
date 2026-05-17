import React, { useState, useEffect, useRef } from 'react';
import { Modal } from '@mui/material';
import { Employee } from '../../../../types/employee';
import { SkillsManager } from './SkillsManager';
import { CertificationsManager } from './CertificationsManager';
import { AvailabilityManager } from './AvailabilityManager';
import { EmergencyContactsManager } from './EmergencyContactsManager';
import { PerformanceTracker } from './PerformanceTracker';
import { DocumentManager } from './DocumentManager';
import ProfileHeader from './ProfileHeader';
import ProfileTabs, { TabType } from './ProfileTabs';
import ProfileOverview from './ProfileOverview';

interface EmployeeProfileProps {
  employee: Employee;
  onEmployeeUpdate: (employee: Employee) => void;
  onClose: () => void;
  readOnly?: boolean;
}

const SAVE_DEBOUNCE_MS = 1000;

export const EmployeeProfile: React.FC<EmployeeProfileProps> = ({
  employee,
  onEmployeeUpdate,
  onClose,
  readOnly = false
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [localEmployee, setLocalEmployee] = useState<Employee>(employee);
  const [isSaving, setIsSaving] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setLocalEmployee(employee);
  }, [employee]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  const handleFieldUpdate = (field: keyof Employee, value: any) => {
    const updated = { ...localEmployee, [field]: value };
    setLocalEmployee(updated);

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    setIsSaving(true);
    saveTimeoutRef.current = setTimeout(() => {
      onEmployeeUpdate(updated);
      setIsSaving(false);
    }, SAVE_DEBOUNCE_MS);
  };

  return (
    <Modal open={true} onClose={onClose} className="flex items-center justify-center p-4">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-hidden">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          <ProfileHeader
            employee={localEmployee}
            isSaving={isSaving}
            readOnly={readOnly}
            onClose={onClose}
          />

          <ProfileTabs activeTab={activeTab} onChange={setActiveTab} />

          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
            {activeTab === 'overview' && <ProfileOverview employee={localEmployee} />}

            {activeTab === 'skills' && (
              <div className="space-y-8">
                <SkillsManager
                  skills={localEmployee.skills || []}
                  onSkillsChange={(skills) => handleFieldUpdate('skills', skills)}
                  readOnly={readOnly}
                />
                <CertificationsManager
                  certifications={localEmployee.certifications || []}
                  onCertificationsChange={(certs) => handleFieldUpdate('certifications', certs)}
                  readOnly={readOnly}
                />
              </div>
            )}

            {activeTab === 'availability' && (
              <AvailabilityManager
                availabilityPreferences={localEmployee.availabilityPreferences || []}
                onAvailabilityChange={(prefs) => handleFieldUpdate('availabilityPreferences', prefs)}
                readOnly={readOnly}
              />
            )}

            {activeTab === 'contacts' && (
              <EmergencyContactsManager
                emergencyContacts={localEmployee.emergencyContacts || []}
                onContactsChange={(contacts) => handleFieldUpdate('emergencyContacts', contacts)}
                readOnly={readOnly}
              />
            )}

            {activeTab === 'performance' && (
              <PerformanceTracker
                performanceReviews={localEmployee.performanceReviews || []}
                currentRating={localEmployee.currentRating}
                onReviewsChange={(reviews) => handleFieldUpdate('performanceReviews', reviews)}
                onRatingChange={(rating) => handleFieldUpdate('currentRating', rating)}
                readOnly={readOnly}
              />
            )}

            {activeTab === 'documents' && (
              <DocumentManager
                documents={localEmployee.documents || []}
                onDocumentsChange={(docs) => handleFieldUpdate('documents', docs)}
                readOnly={readOnly}
              />
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
