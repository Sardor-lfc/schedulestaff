import React, { useState, useEffect } from 'react';
import Appearance from './Appearance';
import DeleteAccount from './DeleteAccount';
import { Settings, User, Shield, Bell, CreditCard, Palette, Trash2, Menu, X, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';

const Setting = () => {
  const [activeTab, setActiveTab] = useState('account');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const menuItems = [
    {
      id: 'account',
      icon: User,
      label: 'Account',
      description: 'Profile information and personal details'
    },
    {
      id: 'security',
      icon: Shield,
      label: 'Security',
      description: 'Password, 2FA, and account security'
    },
    {
      id: 'notifications',
      icon: Bell,
      label: 'Notifications',
      description: 'Email alerts and system preferences'
    },
    {
      id: 'billing',
      icon: CreditCard,
      label: 'Billing',
      description: 'Subscription plans and payment methods'
    },
    {
      id: 'appearance',
      icon: Palette,
      label: 'Appearance',
      description: 'Theme, colors, and visual preferences'
    },
    {
      id: 'delete',
      icon: Trash2,
      label: 'Danger Zone',
      description: 'Account deletion and destructive actions'
    }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'account':
        return <AccountSettings />;
      case 'security':
        return <SecuritySettings />;
      case 'notifications':
        return <NotificationSettings />;
      case 'billing':
        return <BillingSettings />;
      case 'appearance':
        return <Appearance />;
      case 'delete':
        return <DeleteAccount />;
      default:
        return <AccountSettings />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white font-outfit">
                  Settings
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-400 mt-1 font-jakarta">Manage your account preferences and configurations</p>
              </div>
            </div>
            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
              {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 relative">
          {/* Mobile Overlay */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* Sidebar Navigation */}
          <div className={`lg:w-80 ${isSidebarOpen ? 'fixed inset-y-0 left-0 z-50 w-80 lg:relative' : 'hidden lg:block'}`}>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden h-fit">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center space-x-2 font-manrope">
                      <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      <span>Settings Menu</span>
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-base mt-1 font-jakarta">Configure your preferences</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <div className="p-4 space-y-2">
                {menuItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsSidebarOpen(false);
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
                            <IconComponent className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={`font-semibold text-base font-manrope ${
                              isActive ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-white'
                            }`}>
                              {item.label}
                            </h4>
                            <p className={`text-sm mt-1 leading-tight font-jakarta ${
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

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Account Settings Component
const AccountSettings = () => {
  const [userData, setUserData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bio: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/profile`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        setUserData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          email: data.email || '',
          phone: data.phone || '',
          bio: data.bio || ''
        });
      } else {
        setMessage({ type: 'error', text: 'Failed to load profile data' });
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      setMessage({ type: 'error', text: 'Network error while loading profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setUserData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
        credentials: 'include',
      });

      if (response.ok) {
        const updatedData = await response.json();
        setUserData({
          firstName: updatedData.firstName || '',
          lastName: updatedData.lastName || '',
          email: updatedData.email || '',
          phone: updatedData.phone || '',
          bio: updatedData.bio || ''
        });
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        const errorData = await response.json();
        setMessage({ type: 'error', text: errorData.error || 'Failed to update profile' });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: 'Network error while saving profile' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400 font-jakarta">Loading profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Section Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white font-outfit">Account Settings</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400 font-jakarta">Manage your profile information and account details</p>
      </div>

      {/* Message Display */}
      {message.text && (
        <div className={`p-4 rounded-lg ${
          message.type === 'success'
            ? 'bg-green-50 border border-green-200 text-green-800'
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <p className="font-jakarta">{message.text}</p>
        </div>
      )}

      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle className="font-manrope text-xl">Profile Information</CardTitle>
          <CardDescription className="font-jakarta text-base">Update your personal details and contact information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="font-manrope text-base font-semibold">First Name</Label>
              <Input
                id="firstName"
                placeholder="Enter your first name"
                value={userData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 font-jakarta">Your first name as it appears on your profile</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="font-manrope text-base font-semibold">Last Name</Label>
              <Input
                id="lastName"
                placeholder="Enter your last name"
                value={userData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 font-jakarta">Your last name as it appears on your profile</p>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="font-manrope text-base font-semibold">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={userData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-jakarta">Primary email for account notifications and login</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className="font-manrope text-base font-semibold">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={userData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-jakarta">Optional: For account recovery and notifications</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio" className="font-manrope text-base font-semibold">Bio</Label>
            <textarea
              id="bio"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Tell us about yourself"
              value={userData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-jakarta">Brief description about yourself (optional)</p>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-manrope font-medium"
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

// Security Settings Component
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

  // Check if user has password on mount
  useEffect(() => {
    const checkUserPassword = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/profile`, {
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          setHasPassword(data.hasPassword);
          setAuthProvider(data.authProvider || '');
        }
      } catch (error) {
        console.error('Error checking user password:', error);
      } finally {
        setCheckingPassword(false);
      }
    };

    checkUserPassword();
  }, []);

  const handlePasswordChange = (field: string, value: string) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validatePassword = (password: string) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);

    if (password.length < minLength) {
      return 'Password must be at least 8 characters long';
    }
    if (!hasUpperCase) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!hasLowerCase) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!hasNumbers) {
      return 'Password must contain at least one number';
    }
    return null;
  };

  const handleCreatePassword = async () => {
    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });

    // Validation for creating password (no current password needed)
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Both password fields are required' });
      setPasswordLoading(false);
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Passwords do not match' });
      setPasswordLoading(false);
      return;
    }

    const passwordValidationError = validatePassword(passwordData.newPassword);
    if (passwordValidationError) {
      setPasswordMessage({ type: 'error', text: passwordValidationError });
      setPasswordLoading(false);
      return;
    }

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/profile/create-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newPassword: passwordData.newPassword
        }),
        credentials: 'include',
      });

      if (response.ok) {
        setPasswordMessage({ type: 'success', text: 'Password created successfully! You can now use it to log in.' });
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setHasPassword(true);
      } else {
        const errorData = await response.json();
        setPasswordMessage({ type: 'error', text: errorData.error || 'Failed to create password' });
      }
    } catch (error) {
      console.error('Error creating password:', error);
      setPasswordMessage({ type: 'error', text: 'Network error while creating password' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handlePasswordUpdate = async () => {
    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });

    // Validation
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'All password fields are required' });
      setPasswordLoading(false);
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match' });
      setPasswordLoading(false);
      return;
    }

    const passwordValidationError = validatePassword(passwordData.newPassword);
    if (passwordValidationError) {
      setPasswordMessage({ type: 'error', text: passwordValidationError });
      setPasswordLoading(false);
      return;
    }

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        }),
        credentials: 'include',
      });

      if (response.ok) {
        setPasswordMessage({ type: 'success', text: 'Password updated successfully!' });
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      } else {
        const errorData = await response.json();
        setPasswordMessage({ type: 'error', text: errorData.error || 'Failed to update password' });
      }
    } catch (error) {
      console.error('Error updating password:', error);
      setPasswordMessage({ type: 'error', text: 'Network error while updating password' });
    } finally {
      setPasswordLoading(false);
    }
  };

  if (checkingPassword) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400 font-jakarta">Loading security settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Section Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <Shield className="w-6 h-6 text-green-600 dark:text-green-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white font-outfit">Security Settings</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400 font-jakarta">Manage your password, two-factor authentication, and security preferences</p>
      </div>

      {/* Show info banner for OAuth users without password */}
      {!hasPassword && authProvider && (
        <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
          <p className="text-blue-800 dark:text-blue-200 font-jakarta">
            You signed up with {authProvider === 'google' ? 'Google' : 'GitHub'}. Create a password to enable login with email and password.
          </p>
        </div>
      )}

      {/* Password Management */}
      <Card>
        <CardHeader>
          <CardTitle className="font-manrope text-xl">
            {hasPassword ? 'Password' : 'Create Password'}
          </CardTitle>
          <CardDescription className="font-jakarta text-base">
            {hasPassword
              ? 'Update your password to keep your account secure'
              : 'Set up a password to enable traditional login'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Password Message Display */}
          {passwordMessage.text && (
            <div className={`p-4 rounded-lg ${
              passwordMessage.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
            }`}>
              <p className="font-jakarta">{passwordMessage.text}</p>
            </div>
          )}

          {/* Show current password field only if user has password */}
          {hasPassword && (
            <div className="space-y-2">
              <Label htmlFor="currentPassword" className="font-manrope text-base font-semibold">Current Password</Label>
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
            <Label htmlFor="newPassword" className="font-manrope text-base font-semibold">
              {hasPassword ? 'New Password' : 'Password'}
            </Label>
            <Input
              id="newPassword"
              type="password"
              placeholder={hasPassword ? 'Enter new password' : 'Create a password'}
              value={passwordData.newPassword}
              onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-jakarta">Must be at least 8 characters with uppercase, lowercase, and numbers</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="font-manrope text-base font-semibold">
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
            onClick={hasPassword ? handlePasswordUpdate : handleCreatePassword}
            disabled={passwordLoading}
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl font-manrope font-medium"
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

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="font-manrope text-xl">Two-Factor Authentication</CardTitle>
          <CardDescription className="font-jakarta text-base">Add an extra layer of security to your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">SMS Authentication</h4>
              <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Receive codes via text message</p>
            </div>
            <Button variant="outline" className="rounded-xl font-manrope font-medium">
              Enable
            </Button>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">Authenticator App</h4>
              <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Use apps like Google Authenticator or Authy</p>
            </div>
            <Button variant="outline" className="rounded-xl font-manrope font-medium">
              Setup
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Notification Settings Component
const NotificationSettings = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Section Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <Bell className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white font-outfit">Notification Settings</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400 font-jakarta">Control how and when you receive notifications</p>
      </div>

      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="font-manrope text-xl">Email Notifications</CardTitle>
          <CardDescription className="font-jakarta text-base">Choose which emails you'd like to receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">Account Updates</h4>
              <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Important account and security notifications</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">Weekly Reports</h4>
              <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Summary of your weekly activity</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">Marketing Emails</h4>
              <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Product updates and promotional content</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="font-manrope text-xl">Push Notifications</CardTitle>
          <CardDescription className="font-jakarta text-base">Manage browser and mobile push notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">Real-time Alerts</h4>
              <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Immediate notifications for important events</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">Daily Digest</h4>
              <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Summary notification sent once daily</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Billing Settings Component
const BillingSettings = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Section Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
        <div className="flex items-center space-x-3 mb-2">
          <CreditCard className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white font-outfit">Billing & Subscription</h2>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400 font-jakarta">Manage your subscription, payment methods, and billing history</p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="font-manrope text-xl">Current Plan</CardTitle>
          <CardDescription className="font-jakarta text-base">Your active subscription details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-4 px-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <div>
              <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">Professional Plan</h4>
              <p className="text-base text-gray-600 dark:text-gray-400 font-jakarta">$29/month • Renews on March 15, 2024</p>
            </div>
            <Button variant="outline" className="rounded-xl font-manrope font-medium">
              Change Plan
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="text-center p-4 border rounded-xl">
              <h5 className="font-semibold text-base text-gray-900 dark:text-white font-manrope">Users</h5>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-outfit">5/10</p>
            </div>
            <div className="text-center p-4 border rounded-xl">
              <h5 className="font-semibold text-base text-gray-900 dark:text-white font-manrope">Storage</h5>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 font-outfit">2.1/5 GB</p>
            </div>
            <div className="text-center p-4 border rounded-xl">
              <h5 className="font-semibold text-base text-gray-900 dark:text-white font-manrope">Projects</h5>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 font-outfit">12/∞</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle className="font-manrope text-xl">Payment Methods</CardTitle>
          <CardDescription className="font-jakarta text-base">Manage your saved payment methods</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-4 px-4 border rounded-xl">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-6 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">
                VISA
              </div>
              <div>
                <h4 className="font-semibold text-lg text-gray-900 dark:text-white font-manrope">•••• •••• •••• 4242</h4>
                <p className="text-base text-gray-500 dark:text-gray-400 font-jakarta">Expires 12/2026</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="rounded-xl font-manrope font-medium">
                Edit
              </Button>
              <Button variant="outline" size="sm" className="rounded-xl text-red-600 hover:text-red-700 font-manrope font-medium">
                Remove
              </Button>
            </div>
          </div>
          <Button variant="outline" className="w-full rounded-xl font-manrope font-medium">
            Add Payment Method
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Setting;
