import React from 'react';
import { CreditCard } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';

const BillingSettings = () => {
  return (
    <div className="p-6 space-y-6">
      {/* section header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <CreditCard className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Billing & Subscription</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400">Manage your subscription, payment methods, and billing history</p>
      </div>

      {/* current plan */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Current Plan</CardTitle>
          <CardDescription className="text-base">Your active subscription details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-4 px-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Professional Plan</h4>
              <p className="text-base text-gray-600 dark:text-gray-400">$29/month • Renews on March 15, 2024</p>
            </div>
            <Button variant="outline" className="rounded-xl font-medium">
              Change Plan
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="text-center p-4 border rounded-xl">
              <h5 className="font-semibold text-base text-gray-900 dark:text-white">Users</h5>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">5/10</p>
            </div>
            <div className="text-center p-4 border rounded-xl">
              <h5 className="font-semibold text-base text-gray-900 dark:text-white">Storage</h5>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">2.1/5 GB</p>
            </div>
            <div className="text-center p-4 border rounded-xl">
              <h5 className="font-semibold text-base text-gray-900 dark:text-white">Projects</h5>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">12/∞</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* payment methods */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Payment Methods</CardTitle>
          <CardDescription className="text-base">Manage your saved payment methods</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-4 px-4 border rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-6 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">
                VISA
              </div>
              <div>
                <h4 className="font-semibold text-lg text-gray-900 dark:text-white">•••• •••• •••• 4242</h4>
                <p className="text-base text-gray-500 dark:text-gray-400">Expires 12/2026</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="rounded-xl font-medium">
                Edit
              </Button>
              <Button variant="outline" size="sm" className="rounded-xl text-red-600 hover:text-red-700 font-medium">
                Remove
              </Button>
            </div>
          </div>
          <Button variant="outline" className="w-full rounded-xl font-medium">
            Add Payment Method
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default BillingSettings;
