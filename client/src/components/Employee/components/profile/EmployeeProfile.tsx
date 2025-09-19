import React, { useState } from 'react';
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

  const handleFieldUpdate = (field: keyof Employee, value: any) => {
    onEmployeeUpdate({
      ...employee,
      [field]: value
    });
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
                {employee.picture ? (
                  <img
                    src={employee.picture ? `${process.env.REACT_APP_SERVER_URL}/${employee.picture}` : '/default-avatar.png'}
                    alt={employee.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/default-avatar.png';
                    }}
                  />
                ) : (
                  <span className="text-gray-600 font-semibold text-2xl">
                    {employee.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">{employee.name}</h2>
                <p className="text-gray-600">{employee.position}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getEmploymentStatusColor(employee.employmentStatus)}`}>
                    {employee.employmentStatus}
                  </span>
                  <span className="text-sm text-gray-500">ID: {employee.employeeId || employee._id.slice(0, 8)}</span>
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
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900">Contact Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900">{employee.email}</span>
                      </div>
                      {employee.phone && (
                        <div className="flex items-center space-x-3">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-900">{employee.phone}</span>
                        </div>
                      )}
                      {employee.address && (
                        <div className="flex items-center space-x-3">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-900">
                            {employee.address}
                            {employee.city && `, ${employee.city}`}
                            {employee.state && `, ${employee.state}`}
                            {employee.zipCode && ` ${employee.zipCode}`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900">Employment Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Building2 className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900">{employee.company}</span>
                      </div>
                      {employee.department && (
                        <div className="flex items-center space-x-3">
                          <Settings className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-900">{employee.department}</span>
                        </div>
                      )}
                      {employee.hireDate && (
                        <div className="flex items-center space-x-3">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-900">Hired: {formatDate(employee.hireDate)}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-3">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900">{employee.workType}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Information */}
                {employee.notes && (
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-gray-900">Notes</h3>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{employee.notes}</p>
                  </div>
                )}

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {employee.skills?.length || 0}
                    </div>
                    <div className="text-sm text-blue-800">Skills</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {employee.certifications?.length || 0}
                    </div>
                    <div className="text-sm text-green-800">Certifications</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {employee.emergencyContacts?.length || 0}
                    </div>
                    <div className="text-sm text-purple-800">Emergency Contacts</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {employee.currentRating?.toFixed(1) || 'N/A'}
                    </div>
                    <div className="text-sm text-orange-800">Performance Rating</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-8">
                <SkillsManager
                  skills={employee.skills || []}
                  onSkillsChange={(skills) => handleFieldUpdate('skills', skills)}
                  readOnly={readOnly}
                />
                <CertificationsManager
                  certifications={employee.certifications || []}
                  onCertificationsChange={(certifications) => handleFieldUpdate('certifications', certifications)}
                  readOnly={readOnly}
                />
              </div>
            )}

            {activeTab === 'availability' && (
              <AvailabilityManager
                availabilityPreferences={employee.availabilityPreferences || []}
                onAvailabilityChange={(preferences) => handleFieldUpdate('availabilityPreferences', preferences)}
                readOnly={readOnly}
              />
            )}

            {activeTab === 'contacts' && (
              <EmergencyContactsManager
                emergencyContacts={employee.emergencyContacts || []}
                onContactsChange={(contacts) => handleFieldUpdate('emergencyContacts', contacts)}
                readOnly={readOnly}
              />
            )}

            {activeTab === 'performance' && (
              <PerformanceTracker
                performanceReviews={employee.performanceReviews || []}
                currentRating={employee.currentRating}
                onReviewsChange={(reviews) => handleFieldUpdate('performanceReviews', reviews)}
                onRatingChange={(rating) => handleFieldUpdate('currentRating', rating)}
                readOnly={readOnly}
              />
            )}

            {activeTab === 'documents' && (
              <DocumentManager
                documents={employee.documents || []}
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