import React from 'react';
import { User, Award, Clock, PhoneCall, TrendingUp, FileText, LucideIcon } from 'lucide-react';

export type TabType = 'overview' | 'skills' | 'availability' | 'contacts' | 'performance' | 'documents';

const TABS: { id: TabType; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'skills', label: 'Skills & Certifications', icon: Award },
  { id: 'availability', label: 'Availability', icon: Clock },
  { id: 'contacts', label: 'Emergency Contacts', icon: PhoneCall },
  { id: 'performance', label: 'Performance', icon: TrendingUp },
  { id: 'documents', label: 'Documents', icon: FileText },
];

interface Props {
  activeTab: TabType;
  onChange: (tab: TabType) => void;
}

const ProfileTabs = ({ activeTab, onChange }: Props) => {
  return (
    <div className="border-b border-gray-100">
      <nav className="flex space-x-8 px-6">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                isActive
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
  );
};

export default ProfileTabs;
