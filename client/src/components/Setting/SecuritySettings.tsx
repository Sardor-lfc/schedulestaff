import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Message } from './Message';
import { apiGet, apiPut, apiPost } from '../../utils/api';
import { validatePassword, getPasswordRequirements } from './settingsHelpers';
import { API_ENDPOINTS, MESSAGES } from './settingsConstants';

const SecuritySettings = () => {
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [hasPassword, setHasPassword] = useState(true);
  const [checkingPassword, setCheckingPassword] = useState(true);
  const [authProvider, setAuthProvider] = useState('');

  useEffect(() => {
    const checkUserPassword = async () => {
      try {
        const data = await apiGet(API_ENDPOINTS.profile);
        setHasPassword(data.hasPassword);
        setAuthProvider(data.authProvider || '');
      } catch (error) {
        console.error('Error checking user password:', error);
      } finally {
        setCheckingPassword(false);
      }
    };
    checkUserPassword();
  }, []);

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
  };

  const handlePasswordSubmit = async () => {
    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });

    const isCreating = !hasPassword;

    if (hasPassword && !passwordData.currentPassword) {
      setPasswordMessage({ type: 'error', text: MESSAGES.allFieldsRequired });
      setPasswordLoading(false);
      return;
    }
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: isCreating ? 'Both password fields are required' : MESSAGES.allFieldsRequired });
      setPasswordLoading(false);
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: MESSAGES.passwordsDoNotMatch });
      setPasswordLoading(false);
      return;
    }
    const validationError = validatePassword(passwordData.newPassword);
    if (validationError) {
      setPasswordMessage({ type: 'error', text: validationError });
      setPasswordLoading(false);
      return;
    }

    try {
      if (isCreating) {
        await apiPost(API_ENDPOINTS.createPassword, { newPassword: passwordData.newPassword });
        setPasswordMessage({ type: 'success', text: MESSAGES.passwordCreated });
        setHasPassword(true);
      } else {
        await apiPut(API_ENDPOINTS.profile, {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        });
        setPasswordMessage({ type: 'success', text: MESSAGES.passwordUpdated });
      }
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error(`Error ${isCreating ? 'creating' : 'updating'} password:`, error);
      const fallback = isCreating ? 'Failed to create password' : MESSAGES.passwordUpdateFailed;
      setPasswordMessage({ type: 'error', text: error instanceof Error ? error.message : fallback });
    } finally {
      setPasswordLoading(false);
    }
  };

  if (checkingPassword) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">Loading security settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* section header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <Shield className="w-6 h-6 text-green-600 dark:text-green-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Security Settings</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400">Manage your password, two-factor authentication, and security preferences</p>
      </div>

      {/* info banner for OAuth users without password */}
      {!hasPassword && authProvider && (
        <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
          <p className="text-blue-800 dark:text-blue-200">
            You signed up with {authProvider === 'google' ? 'Google' : 'GitHub'}. Create a password to enable login with email and password.
          </p>
        </div>
      )}

      {/* password management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            {hasPassword ? 'Password' : 'Create Password'}
          </CardTitle>
          <CardDescription className="text-base">
            {hasPassword
              ? 'Update your password to keep your account secure'
              : 'Set up a password to enable traditional login'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {passwordMessage.text && <Message type={passwordMessage.type as 'success' | 'error'} text={passwordMessage.text} />}

          {hasPassword && (
            <div className="space-y-2">
              <Label htmlFor="currentPassword" className="text-base font-semibold">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                placeholder="Enter current password"
                value={passwordData.currentPassword}
                onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="newPassword" className="text-base font-semibold">
              {hasPassword ? 'New Password' : 'Password'}
            </Label>
            <Input
              id="newPassword"
              type="password"
              placeholder={hasPassword ? 'Enter new password' : 'Create a password'}
              value={passwordData.newPassword}
              onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400">{getPasswordRequirements()}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-base font-semibold">
              {hasPassword ? 'Confirm New Password' : 'Confirm Password'}
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder={hasPassword ? 'Confirm new password' : 'Confirm your password'}
              value={passwordData.confirmPassword}
              onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
            />
          </div>

          <Button
            onClick={handlePasswordSubmit}
            disabled={passwordLoading}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium"
          >
            {passwordLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {hasPassword ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              hasPassword ? 'Update Password' : 'Create Password'
            )}
          </Button>
        </CardContent>
      </Card>

      {/* two-factor auth */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Two-Factor Authentication</CardTitle>
          <CardDescription className="text-base">Add an extra layer of security to your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">SMS Authentication</h4>
              <p className="text-base text-gray-500 dark:text-gray-400">Receive codes via text message</p>
            </div>
            <Button variant="outline" className="rounded-xl font-medium">
              Enable
            </Button>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white">Authenticator App</h4>
              <p className="text-base text-gray-500 dark:text-gray-400">Use apps like Google Authenticator or Authy</p>
            </div>
            <Button variant="outline" className="rounded-xl font-medium">
              Setup
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SecuritySettings;
