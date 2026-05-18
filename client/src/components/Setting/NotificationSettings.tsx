import React from 'react';
import { Bell } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Switch } from '../ui/switch';

const NotificationSettings = () => {
  return (
    <div className="p-6 space-y-6">
      {/* section header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <Bell className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Notification Settings</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400">Control how and when you receive notifications</p>
      </div>

      {/* email notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Email Notifications</CardTitle>
          <CardDescription className="text-base">Choose which emails you'd like to receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Account Updates</h4>
              <p className="text-base text-gray-500 dark:text-gray-400">Important account and security notifications</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Weekly Reports</h4>
              <p className="text-base text-gray-500 dark:text-gray-400">Summary of your weekly activity</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Marketing Emails</h4>
              <p className="text-base text-gray-500 dark:text-gray-400">Product updates and promotional content</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* push notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Push Notifications</CardTitle>
          <CardDescription className="text-base">Manage browser and mobile push notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Real-time Alerts</h4>
              <p className="text-base text-gray-500 dark:text-gray-400">Immediate notifications for important events</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Daily Digest</h4>
              <p className="text-base text-gray-500 dark:text-gray-400">Summary notification sent once daily</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotificationSettings;
