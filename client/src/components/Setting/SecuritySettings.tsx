import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Message } from './Message';
import { validatePassword, getPasswordRequirements } from './settingsHelpers';
import { MESSAGES } from './settingsConstants';
import { useCreatePassword, useProfile, useUpdateProfile } from '../../hooks/useProfileQuery';
import { Skeleton } from '../ui/skeleton';

const SecuritySettings = () => {
  // same cache the account tab uses, so switching tabs is instant
  const { data: profile, isPending: checkingPassword } = useProfile();
  const createPassword = useCreatePassword();
  const updateProfile = useUpdateProfile();

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  const passwordLoading = createPassword.isPending || updateProfile.isPending;
  // github and google logins have no password until they set one
  const hasPassword = profile?.hasPassword ?? true;
  const authProvider = profile?.authProvider || '';

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
  };

  const handlePasswordSubmit = async () => {
    setPasswordMessage({ type: '', text: '' });

    const isCreating = !hasPassword;
    const fail = (text: string) => setPasswordMessage({ type: 'error', text });

    if (hasPassword && !passwordData.currentPassword) {
      fail(MESSAGES.allFieldsRequired);
      return;
    }
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      fail(isCreating ? 'Both password fields are required' : MESSAGES.allFieldsRequired);
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      fail(MESSAGES.passwordsDoNotMatch);
      return;
    }
    const validationError = validatePassword(passwordData.newPassword);
    if (validationError) {
      fail(validationError);
      return;
    }

    try {
      if (isCreating) {
        await createPassword.mutateAsync(passwordData.newPassword);
        setPasswordMessage({ type: 'success', text: MESSAGES.passwordCreated });
      } else {
        await updateProfile.mutateAsync({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        });
        setPasswordMessage({ type: 'success', text: MESSAGES.passwordUpdated });
      }
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error(`Error ${isCreating ? 'creating' : 'updating'} password:`, error);
      const fallback = isCreating ? 'Failed to create password' : MESSAGES.passwordUpdateFailed;
      fail(error instanceof Error ? error.message : fallback);
    }
  };

  if (checkingPassword) {
    return (
      <div className="p-6 space-y-6">
        <div className="border-b border-gray-200 dark:border-gray-700 pb-6 space-y-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="space-y-4 max-w-md">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
          <Skeleton className="h-10 w-36 rounded-lg" />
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
