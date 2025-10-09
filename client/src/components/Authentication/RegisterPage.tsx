import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, User, Mail, Lock, ArrowRight, CheckCircle, AlertCircle, Phone, FileText } from 'lucide-react';

// Import beautiful fonts
import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-sans/700.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  async function register(event: React.FormEvent) {
    event.preventDefault();
    setError('');

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError('All required fields must be filled');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const fullName = `${firstName} ${lastName}`;
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName,
          lastName,
          fullName,
          email,
          phone,
          bio,
          username: email,
          password,
          authProvider: 'local'
        }),
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Registration successful', data);
        setShowSuccess(true);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  function closeModalAndNavigate() {
    setShowSuccess(false);
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50/30 to-purple-50/40 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 px-4 py-12 font-geist transition-colors duration-300">
      <div className="w-full max-w-2xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 dark:from-white dark:via-gray-200 dark:to-gray-300 bg-clip-text text-transparent transition-colors duration-300">
            Join Shiftify
          </h1>
          <p className="text-base font-body text-slate-600 dark:text-gray-400 font-medium transition-colors duration-300">
            Create your account to get started with our platform
          </p>
        </div>

        {/* Registration Card */}
        <Card className="border-slate-200 dark:border-gray-700 shadow-xl shadow-slate-200/50 dark:shadow-gray-900/50 backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 transition-colors duration-300">
          <CardHeader className="space-y-2 pb-4">
            <CardTitle className="text-2xl font-display font-semibold text-center text-slate-900 dark:text-white transition-colors duration-300">
              Create Account
            </CardTitle>
            <CardDescription className="text-center font-body text-slate-600 dark:text-gray-400 text-base transition-colors duration-300">
              Enter your information to create your account
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <form onSubmit={register} className="space-y-6">
              {/* First Name and Last Name Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="firstName" className="text-sm font-manrope font-semibold text-slate-700 dark:text-gray-300 transition-colors duration-300">
                    First Name *
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-gray-500 transition-colors duration-300" />
                    <Input
                      id="firstName"
                      type="text"
                      placeholder="Your first name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="pl-10 h-12 border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-slate-500 dark:focus:border-slate-400 focus:ring-slate-500 dark:focus:ring-slate-400 font-body transition-all duration-300"
                      disabled={loading}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="lastName" className="text-sm font-manrope font-semibold text-slate-700 dark:text-gray-300 transition-colors duration-300">
                    Last Name *
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-gray-500 transition-colors duration-300" />
                    <Input
                      id="lastName"
                      type="text"
                      placeholder="Your last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="pl-10 h-12 border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-slate-500 dark:focus:border-slate-400 focus:ring-slate-500 dark:focus:ring-slate-400 font-body transition-all duration-300"
                      disabled={loading}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-3">
                <Label htmlFor="email" className="text-sm font-manrope font-semibold text-slate-700 dark:text-gray-300 transition-colors duration-300">
                  Email Address *
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-gray-500 transition-colors duration-300" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-slate-500 dark:focus:border-slate-400 focus:ring-slate-500 dark:focus:ring-slate-400 font-body transition-all duration-300"
                    disabled={loading}
                    autoComplete="email"
                    required
                  />
                </div>
                <p className="text-xs font-body text-slate-500 dark:text-gray-400 transition-colors duration-300">
                  This will be used for login and notifications
                </p>
              </div>

              {/* Phone Number Field */}
              <div className="space-y-3">
                <Label htmlFor="phone" className="text-sm font-manrope font-semibold text-slate-700 dark:text-gray-300 transition-colors duration-300">
                  Phone Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-gray-500 transition-colors duration-300" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10 h-12 border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-slate-500 dark:focus:border-slate-400 focus:ring-slate-500 dark:focus:ring-slate-400 font-body transition-all duration-300"
                    disabled={loading}
                  />
                </div>
                <p className="text-xs font-body text-slate-500 dark:text-gray-400 transition-colors duration-300">
                  Optional: For account recovery and notifications
                </p>
              </div>

              {/* Bio Field */}
              <div className="space-y-3">
                <Label htmlFor="bio" className="text-sm font-manrope font-semibold text-slate-700 dark:text-gray-300 transition-colors duration-300">
                  Bio
                </Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 h-4 w-4 text-slate-400 dark:text-gray-500 transition-colors duration-300" />
                  <textarea
                    id="bio"
                    placeholder="Tell us a bit about yourself..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="pl-10 min-h-[100px] w-full rounded-md border border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm font-body text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-slate-500 dark:focus:border-slate-400 focus:ring-2 focus:ring-slate-500 dark:focus:ring-slate-400 focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-all duration-300 resize-none"
                    disabled={loading}
                    rows={4}
                  />
                </div>
                <p className="text-xs font-body text-slate-500 dark:text-gray-400 transition-colors duration-300">
                  Optional: Brief description about yourself
                </p>
              </div>

              {/* Password Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="password" className="text-sm font-manrope font-semibold text-slate-700 dark:text-gray-300 transition-colors duration-300">
                    Password *
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-gray-500 transition-colors duration-300" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Create password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 h-12 border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-slate-500 dark:focus:border-slate-400 focus:ring-slate-500 dark:focus:ring-slate-400 font-body transition-all duration-300"
                      disabled={loading}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="confirmPassword" className="text-sm font-manrope font-semibold text-slate-700 dark:text-gray-300 transition-colors duration-300">
                    Confirm Password *
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-gray-500 transition-colors duration-300" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10 h-12 border-slate-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 focus:border-slate-500 dark:focus:border-slate-400 focus:ring-slate-500 dark:focus:ring-slate-400 font-body transition-all duration-300"
                      disabled={loading}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs font-body text-slate-500 dark:text-gray-400 transition-colors duration-300">
                Password must be at least 6 characters long
              </p>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 p-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg font-body font-medium transition-colors duration-300">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              {/* Create Account Button */}
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 dark:from-slate-700 dark:to-slate-600 dark:hover:from-slate-600 dark:hover:to-slate-500 text-white font-manrope font-semibold text-base shadow-lg shadow-slate-900/25 dark:shadow-slate-900/50 transition-all duration-300"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span className="font-body">Creating account...</span>
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>

              {/* Footer Links */}
              <div className="text-center pt-2 space-y-2">
                <p className="text-sm font-body text-slate-600 dark:text-gray-400 transition-colors duration-300">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="font-manrope font-semibold text-slate-900 dark:text-white hover:text-slate-700 dark:hover:text-gray-300 transition-colors duration-300"
                  >
                    Sign in here
                  </button>
                </p>
                <p className="text-xs font-body text-slate-500 dark:text-gray-400 transition-colors duration-300">
                  Fields marked with * are required
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 dark:text-gray-400 space-x-4 font-body transition-colors duration-300">
          <a href="/contact" className="hover:text-slate-700 dark:hover:text-gray-300 transition-colors duration-300 font-medium">Contact</a>
          <span className="text-slate-400 dark:text-gray-600">•</span>
          <a href="/privacy" className="hover:text-slate-700 dark:hover:text-gray-300 transition-colors duration-300 font-medium">Privacy</a>
          <span className="text-slate-400 dark:text-gray-600">•</span>
          <a href="/terms" className="hover:text-slate-700 dark:hover:text-gray-300 transition-colors duration-300 font-medium">Terms</a>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50 dark:bg-black/70 px-4 transition-colors duration-300">
          <Card className="w-full max-w-md shadow-2xl border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors duration-300">
            <CardContent className="pt-6 pb-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-3 transition-colors duration-300">
                  <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400 transition-colors duration-300" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-display font-semibold text-slate-900 dark:text-white transition-colors duration-300">
                  Welcome to Shiftify!
                </h3>
                <p className="text-sm font-body text-slate-600 dark:text-gray-400 transition-colors duration-300">
                  Your account has been created successfully. You can now sign in to get started.
                </p>
              </div>

              <Button
                onClick={closeModalAndNavigate}
                className="w-full h-11 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 dark:from-slate-700 dark:to-slate-600 dark:hover:from-slate-600 dark:hover:to-slate-500 text-white font-manrope font-semibold shadow-lg shadow-slate-900/25 dark:shadow-slate-900/50 transition-all duration-300"
              >
                Continue to Sign In
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}