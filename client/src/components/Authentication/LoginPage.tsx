import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, Mail, Lock, Github, Eye, EyeOff, Link, Smartphone } from 'lucide-react';
import GoogleIcon from '@mui/icons-material/Google';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { initializeUserSession } from '../../utils/clearLocalStorage';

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

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();
  const userContext = useUserContext();

  // Check for OAuth error messages in URL parameters
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    if (error) {
      let errorMessage;
      switch (error) {
        case 'google_auth_failed':
          errorMessage = 'Google authentication failed. Please try again.';
          break;
        case 'github_auth_failed':
          errorMessage = 'GitHub authentication failed. Please try again.';
          break;
        case 'no_user_found':
          errorMessage = 'Authentication completed but no user data found.';
          break;
        case 'callback_error':
          errorMessage = 'An error occurred during authentication.';
          break;
        default:
          errorMessage = 'Authentication failed. Please try again.';
      }
      setLoginError(errorMessage);

      // Clear the error from URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  if (!userContext) return null;
  const { setUserInfo } = userContext;

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoginError('');

    if (!username || !password) {
      setLoginError('Username and password are required');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
        credentials: 'include',
      });

      const data = await response.json();

      if (response.ok) {
        // Clear any old localStorage data when user logs in
        initializeUserSession();
        setUserInfo(data);
        navigate('/dashboard');
      } else {
        setLoginError(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoginError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = `${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/auth/google`;
  };

  const handleGuestLogin = async () => {
    try {
      setLoading(true);
      setLoginError('');

      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/auth/guest`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error('Guest login failed');
      }

      const data = await response.json();
      setUserInfo(data);
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Guest login error:', error);
      setLoginError('Failed to login as guest. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGithubLogin = () => {
    window.location.href = `${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/auth/github`;
  };

  const handleMagicLinkLogin = () => {
    // Placeholder - Magic Link functionality not implemented
    console.log('Magic Link login clicked');
  };

  const handleOTPLogin = () => {
    // Placeholder - OTP functionality not implemented
    console.log('OTP login clicked');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-xl font-bold text-white">S</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors duration-300">Shiftify</h1>
              <p className="text-gray-600 dark:text-gray-400 transition-colors duration-300">Sign in to your account</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Side - Login Form */}
          <div className="space-y-6">
            <Card className="border-gray-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-800 transition-colors duration-300">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-300">
                  Sign In with Password
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={login} className="space-y-4">
                  {/* Email/Username Field */}
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-300">
                      Email or Username
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500 transition-colors duration-300" />
                      <Input
                        id="username"
                        type="text"
                        placeholder="Enter your email or username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="pl-10 h-12 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-300"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-300">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500 transition-colors duration-300" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-12 h-12 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-blue-500 dark:focus:ring-blue-400 transition-all duration-300"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-300 focus:outline-none"
                        disabled={loading}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Error Message */}
                  {loginError && (
                    <div className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg transition-colors duration-300">
                      {loginError}
                    </div>
                  )}

                  {/* Sign In Button */}
                  <Button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold transition-all duration-300 shadow-lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </Button>

                  {/* Forgot Password Link */}
                  <div className="text-left">
                    <a
                      href="/forgot-password"
                      className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors duration-300"
                    >
                      Forgot your password?
                    </a>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Register Link */}
            <div className="text-left">
              <span className="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">Don't have an account? </span>
              <a
                href="/register"
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold transition-colors duration-300"
              >
                Create one now
              </a>
            </div>
          </div>

          {/* Right Side - Alternative Sign In Options */}
          <div className="space-y-6">
            <Card className="border-gray-200 dark:border-gray-700 shadow-lg bg-white dark:bg-gray-800 transition-colors duration-300">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-300">
                  Quick Sign In Options
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 transition-colors duration-300">
                  Choose your preferred authentication method
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* All Sign In Options in One Row */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="h-16 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 transition-all duration-300 flex flex-col items-center justify-center space-y-1"
                  >
                    <GoogleIcon className="h-5 w-5 text-red-500" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-300">Google</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGithubLogin}
                    disabled={loading}
                    className="h-16 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 transition-all duration-300 flex flex-col items-center justify-center space-y-1"
                  >
                    <Github className="h-5 w-5 text-gray-700 dark:text-gray-300 transition-colors duration-300" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-300">GitHub</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleMagicLinkLogin}
                    disabled={loading}
                    className="h-16 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 transition-all duration-300 flex flex-col items-center justify-center space-y-1"
                  >
                    <Link className="h-5 w-5 text-purple-600 dark:text-purple-400 transition-colors duration-300" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-300">Magic Link</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleOTPLogin}
                    disabled={loading}
                    className="h-16 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 transition-all duration-300 flex flex-col items-center justify-center space-y-1"
                  >
                    <Smartphone className="h-5 w-5 text-green-600 dark:text-green-400 transition-colors duration-300" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-300">Phone OTP</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGuestLogin}
                    disabled={loading}
                    className="h-16 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 transition-all duration-300 flex flex-col items-center justify-center space-y-1"
                  >
                    <PersonOutlineIcon className="h-5 w-5 text-gray-600 dark:text-gray-400 transition-colors duration-300" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors duration-300">Guest</span>
                  </Button>
                </div>

                {/* Help Text */}
                <div className="text-center pt-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">
                    Click any option above for quick access
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Additional Info */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 transition-colors duration-300">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2 transition-colors duration-300">New to Shiftify?</h3>
              <p className="text-sm text-blue-800 dark:text-blue-400 mb-3 transition-colors duration-300">
                Get started with our powerful scheduling and staff management tools.
              </p>
              <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 transition-colors duration-300">
                <li>• Manage employee schedules efficiently</li>
                <li>• Track time and attendance</li>
                <li>• Handle leave requests seamlessly</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700 transition-colors duration-300">
          <div className="flex items-center justify-center space-x-6 text-xs text-gray-500 dark:text-gray-400 transition-colors duration-300">
            <a href="/contact" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-300">Contact</a>
            <span>•</span>
            <a href="/privacy" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-300">Privacy</a>
            <span>•</span>
            <a href="/terms" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors duration-300">Terms</a>
          </div>
        </div>
      </div>
    </div>
  );
}