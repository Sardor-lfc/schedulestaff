import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, User, Mail, Lock, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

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
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  async function register(event: React.FormEvent) {
    event.preventDefault();
    setError('');

    if (!fullName || !username || !password) {
      setError('All fields are required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, username, password, authProvider: 'local' }),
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50/30 to-purple-50/40 px-4 py-12 font-geist">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-display font-bold tracking-tight text-slate-900 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 bg-clip-text text-transparent">
            Join ScheduleStaff
          </h1>
          <p className="text-base font-body text-slate-600 font-medium">
            Create your account to get started
          </p>
        </div>

        {/* Registration Card */}
        <Card className="border-slate-200 shadow-xl shadow-slate-200/50 backdrop-blur-sm bg-white/80">
          <CardHeader className="space-y-2 pb-4">
            <CardTitle className="text-2xl font-display font-semibold text-center text-slate-900">
              Create Account
            </CardTitle>
            <CardDescription className="text-center font-body text-slate-600 text-base">
              Enter your information to create your account
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <form onSubmit={register} className="space-y-4">
              {/* Full Name Field */}
              <div className="space-y-3">
                <Label htmlFor="fullName" className="text-sm font-manrope font-semibold text-slate-700">
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10 h-12 border-slate-300 focus:border-slate-500 focus:ring-slate-500 font-body text-slate-900 placeholder:text-slate-400 transition-all duration-200"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Username/Email Field */}
              <div className="space-y-3">
                <Label htmlFor="username" className="text-sm font-manrope font-semibold text-slate-700">
                  Email or Username
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter your email or username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-10 h-12 border-slate-300 focus:border-slate-500 focus:ring-slate-500 font-body text-slate-900 placeholder:text-slate-400 transition-all duration-200"
                    disabled={loading}
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-3">
                <Label htmlFor="password" className="text-sm font-manrope font-semibold text-slate-700">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 h-12 border-slate-300 focus:border-slate-500 focus:ring-slate-500 font-body text-slate-900 placeholder:text-slate-400 transition-all duration-200"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
                <p className="text-xs font-body text-slate-500">
                  Password must be at least 6 characters long
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg font-body font-medium">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              {/* Create Account Button */}
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white font-manrope font-semibold text-base shadow-lg shadow-slate-900/25 transition-all duration-200"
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
              <div className="text-center pt-2">
                <p className="text-sm font-body text-slate-600">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="font-manrope font-semibold text-slate-900 hover:text-slate-700 transition-colors"
                  >
                    Sign in here
                  </button>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-slate-500 space-x-4 font-body">
          <a href="/contact" className="hover:text-slate-700 transition-colors font-medium">Contact</a>
          <span className="text-slate-400">•</span>
          <a href="/privacy" className="hover:text-slate-700 transition-colors font-medium">Privacy</a>
          <span className="text-slate-400">•</span>
          <a href="/terms" className="hover:text-slate-700 transition-colors font-medium">Terms</a>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/50 px-4">
          <Card className="w-full max-w-md shadow-2xl border-slate-200 bg-white">
            <CardContent className="pt-6 pb-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-green-100 p-3">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-xl font-display font-semibold text-slate-900">
                  Welcome to ScheduleStaff!
                </h3>
                <p className="text-sm font-body text-slate-600">
                  Your account has been created successfully. You can now sign in to get started.
                </p>
              </div>

              <Button
                onClick={closeModalAndNavigate}
                className="w-full h-11 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white font-manrope font-semibold shadow-lg shadow-slate-900/25"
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