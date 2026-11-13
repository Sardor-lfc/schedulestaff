import React from 'react';
import { User, Shield, Bell, CreditCard, Palette, Trash2, Settings, X, ChevronRight, Building2 } from 'lucide-react';
import { Button } from '../ui/button';
import { useUserContext } from '../../UserContext';
import { can, Capability } from '../../utils/permissions';

export const SETTINGS_MENU: { id: string; icon: any; label: string; description: string; capability?: Capability }[] = [
  { id: 'account', icon: User, label: 'Account', description: 'Profile information and personal details' },
  { id: 'organisation', icon: Building2, label: 'Organisation', description: 'Timezone, week start, positions and departments', capability: 'companies.manage' },
  { id: 'security', icon: Shield, label: 'Security', description: 'Password, 2FA, and account security' },
  { id: 'notifications', icon: Bell, label: 'Notifications', description: 'Email alerts and system preferences' },
  { id: 'billing', icon: CreditCard, label: 'Billing', description: 'Subscription plans and payment methods' },
  { id: 'appearance', icon: Palette, label: 'Appearance', description: 'Theme, colors, and visual preferences' },
  { id: 'delete', icon: Trash2, label: 'Danger Zone', description: 'Account deletion and destructive actions' }
];

interface Props {
  activeTab: string;
  isOpen: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
}

const SettingsSidebar = ({ activeTab, isOpen, onSelect, onClose }: Props) => {
  const role = useUserContext()?.userInfo?.role;
  const menu = SETTINGS_MENU.filter((item) => !item.capability || can(role, item.capability));

  return (
    <div className={`lg:w-80 ${isOpen ? 'fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] lg:max-w-none lg:relative' : 'hidden lg:block'}`}>
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden h-fit">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <span>Settings Menu</span>
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-base mt-1">Configure your preferences</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-2">
          {menu.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelect(item.id);
                  onClose();
                }}
                className={`w-full text-left transition-all duration-200 rounded-xl p-4 group ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shadow-sm'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-100 dark:bg-blue-800/30 text-blue-600 dark:text-blue-400'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 group-hover:bg-gray-200 dark:group-hover:bg-gray-600'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-semibold text-base ${
                        isActive ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'
                      }`}>
                        {item.label}
                      </h4>
                      <p className={`text-sm mt-1 leading-tight ${
                        isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300'
                  }`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SettingsSidebar;
