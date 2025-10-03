import React, { useState, useEffect, useRef } from 'react';
import { Employee } from '../../../../types/employee';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  Clock,
  Edit3,
  Settings,
  Award,
  FileText,
  PhoneCall,
  TrendingUp,
  X
} from 'lucide-react';
import { Button } from '../../../ui/button';
import { SkillsManager } from './SkillsManager';
import { CertificationsManager } from './CertificationsManager';
import { AvailabilityManager } from './AvailabilityManager';
import { EmergencyContactsManager } from './EmergencyContactsManager';
import { PerformanceTracker } from './PerformanceTracker';
import { DocumentManager } from './DocumentManager';
import { Modal } from '@mui/material';

interface EmployeeProfileProps {
  employee: Employee;
  onEmployeeUpdate: (employee: Employee) => void;
  onClose: () => void;
  readOnly?: boolean;
}

type TabType = 'overview' | 'skills' | 'availability' | 'contacts' | 'performance' | 'documents';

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

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  const handleFieldUpdate = (field: keyof Employee, value: any) => {
    const updatedEmployee = {
      ...localEmployee,
      [field]: value
    };
    setLocalEmployee(updatedEmployee);

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout to save after 1 second of inactivity
    setIsSaving(true);
    saveTimeoutRef.current = setTimeout(() => {
      onEmployeeUpdate(updatedEmployee);
      setIsSaving(false);
    }, 1000);
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString();
  };

  const getEmploymentStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Inactive': return 'bg-gray-100 text-gray-800';
      case 'Terminated': return 'bg-red-100 text-red-800';
      case 'On Leave': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'skills', label: 'Skills & Certifications', icon: Award },
    { id: 'availability', label: 'Availability', icon: Clock },
    { id: 'contacts', label: 'Emergency Contacts', icon: PhoneCall },
    { id: 'performance', label: 'Performance', icon: TrendingUp },
    { id: 'documents', label: 'Documents', icon: FileText },
  ];

  return (
    <Modal open={true} onClose={onClose} className="flex items-center justify-center p-4">
      <div className="relative w-full max-w-6xl max-h-[90vh] overflow-hidden">
        <div className="bg-white rounded-lg shadow-lg border border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center">
                {localEmployee.picture ? (
                  <img
                    src={localEmployee.picture ? `${process.env.REACT_APP_SERVER_URL}/${localEmployee.picture}` : '/default-avatar.png'}
                    alt={localEmployee.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/default-avatar.png';
                    }}
                  />
                ) : (
                  <span className="text-gray-600 font-semibold text-2xl">
                    {localEmployee.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">{localEmployee.name}</h2>
                <p className="text-gray-600">{localEmployee.position}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getEmploymentStatusColor(localEmployee.employmentStatus)}`}>
                    {localEmployee.employmentStatus}
                  </span>
                  <span className="text-sm text-gray-500">ID: {localEmployee.employeeId || localEmployee._id.slice(0, 8)}</span>
                  {isSaving && (
                    <span className="text-xs text-blue-600 flex items-center">
                      <span className="animate-pulse">● Saving...</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {!readOnly && (
                <Button size="sm" variant="outline">
                  <Edit3 className="w-4 h-4 mr-1" />
                  Edit Profile
                </Button>
              )}
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-100">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-gray-900 text-gray-900'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 200px)' }}>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white border border-gray-200 p-4 rounded-lg">
                    <div className="text-sm font-medium text-gray-500 uppercase mb-1">Skills</div>
                    <div className="text-3xl font-semibold text-gray-900">{localEmployee.skills?.length || 0}</div>
                  </div>
                  <div className="bg-white border border-gray-200 p-4 rounded-lg">
                    <div className="text-sm font-medium text-gray-500 uppercase mb-1">Certifications</div>
                    <div className="text-3xl font-semibold text-gray-900">{localEmployee.certifications?.length || 0}</div>
                  </div>
                  <div className="bg-white border border-gray-200 p-4 rounded-lg">
                    <div className="text-sm font-medium text-gray-500 uppercase mb-1">Contacts</div>
                    <div className="text-3xl font-semibold text-gray-900">{localEmployee.emergencyContacts?.length || 0}</div>
                  </div>
                  <div className="bg-white border border-gray-200 p-4 rounded-lg">
                    <div className="text-sm font-medium text-gray-500 uppercase mb-1">Rating</div>
                    <div className="text-3xl font-semibold text-gray-900">{localEmployee.currentRating?.toFixed(1) || 'N/A'}</div>
                  </div>
                </div>

                {/* Personal Information */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide mb-4">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Full Name</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.name}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Email</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.email}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Gender</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.gender || 'Not specified'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Employee ID</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.employeeId || localEmployee._id.slice(0, 8)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Position</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.position}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Company</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.company}</span>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide mb-4">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Phone</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.phone || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Department</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.department || 'Not assigned'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Address</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.address || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">City</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.city || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">State</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.state || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">ZIP Code</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.zipCode || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100 md:col-span-2">
                      <span className="text-base text-gray-600">Country</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.country || 'Not provided'}</span>
                    </div>
                  </div>
                </div>

                {/* Employment Details */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide mb-4">Employment Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Employment Status</span>
                      <span className={`text-base font-medium px-2 py-0.5 rounded ${getEmploymentStatusColor(localEmployee.employmentStatus)}`}>
                        {localEmployee.employmentStatus}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Work Type</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.workType}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Hire Date</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.hireDate ? formatDate(localEmployee.hireDate) : 'Not set'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Salary</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.salary ? `$${localEmployee.salary.toLocaleString()}` : 'Not set'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Hourly Rate</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.hourlyRate ? `$${localEmployee.hourlyRate}/hr` : 'Not set'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Available for Shifts</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.isAvailable ? 'Yes' : 'No'}</span>
                    </div>
                  </div>
                </div>

                {/* System Information */}
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide mb-4">System Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Created At</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.createdAt ? formatDate(localEmployee.createdAt) : 'Not available'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-base text-gray-600">Last Updated</span>
                      <span className="text-base font-medium text-gray-900">{localEmployee.updatedAt ? formatDate(localEmployee.updatedAt) : 'Not available'}</span>
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                {localEmployee.notes && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-base font-semibold text-gray-900 uppercase tracking-wide mb-4">Notes</h3>
                    <p className="text-base text-gray-700 leading-relaxed">{localEmployee.notes}</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-8">
                <SkillsManager
                  skills={localEmployee.skills || []}
                  onSkillsChange={(skills) => handleFieldUpdate('skills', skills)}
                  readOnly={readOnly}
                />
                <CertificationsManager
                  certifications={localEmployee.certifications || []}
                  onCertificationsChange={(certifications) => handleFieldUpdate('certifications', certifications)}
                  readOnly={readOnly}
                />
              </div>
            )}

            {activeTab === 'availability' && (
              <AvailabilityManager
                availabilityPreferences={localEmployee.availabilityPreferences || []}
                onAvailabilityChange={(preferences) => handleFieldUpdate('availabilityPreferences', preferences)}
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
                onDocumentsChange={(documents) => handleFieldUpdate('documents', documents)}
                readOnly={readOnly}
              />
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};