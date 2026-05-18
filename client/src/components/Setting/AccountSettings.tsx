import React, { useState, useEffect } from 'react';
import { User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Message } from './Message';
import { apiGet, apiPut } from '../../utils/api';
import { API_ENDPOINTS, MESSAGES } from './settingsConstants';

const emptyUser = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  bio: ''
};

const AccountSettings = () => {
  const [userData, setUserData] = useState(emptyUser);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await apiGet(API_ENDPOINTS.profile);
        setUserData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          phone: data.phone || '',
          bio: data.bio || ''
        });
      } catch (error) {
        console.error('Error fetching user data:', error);
        setMessage({ type: 'error', text: MESSAGES.profileLoadFailed });
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleInputChange = (field: string, value: string) => {
    setUserData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const updated = await apiPut(API_ENDPOINTS.profile, userData);
      setUserData({
        firstName: updated.firstName || '',
        lastName: updated.lastName || '',
        email: updated.email || '',
        phone: updated.phone || '',
        bio: updated.bio || ''
      });
      setMessage({ type: 'success', text: MESSAGES.profileUpdated });
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : MESSAGES.profileUpdateFailed });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* section header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Account Settings</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400">Manage your profile information and account details</p>
      </div>

      {message.text && <Message type={message.type as 'success' | 'error'} text={message.text} />}

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Profile Information</CardTitle>
          <CardDescription className="text-base">Update your personal details and contact information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-base font-semibold">First Name</Label>
              <Input
                id="firstName"
                placeholder="Enter your first name"
                value={userData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
              />
              <p className="text-sm text-gray-500 dark:text-gray-400">Your first name as it appears on your profile</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-base font-semibold">Last Name</Label>
              <Input
                id="lastName"
                placeholder="Enter your last name"
                value={userData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
              />
              <p className="text-sm text-gray-500 dark:text-gray-400">Your last name as it appears on your profile</p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-base font-semibold">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={userData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400">Primary email for account notifications and login</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-base font-semibold">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={userData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400">Optional: For account recovery and notifications</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio" className="text-base font-semibold">Bio</Label>
            <textarea
              id="bio"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Tell us about yourself"
              value={userData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400">Brief description about yourself (optional)</p>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccountSettings;
