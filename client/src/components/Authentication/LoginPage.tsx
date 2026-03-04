import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, Mail, Lock, Github, Eye, EyeOff, Chrome, UserCircle } from 'lucide-react';
import { initializeUserSession } from '../../utils/clearLocalStorage';
import { AuthService } from './services';
import { OAUTH_ERROR_TYPES, OAUTH_ERROR_MESSAGES, AUTH_ROUTES } from './constants';
import { getOAuthErrorFromUrl, clearUrlParams, validateRequiredFields } from './utils';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();
  const userContext = useUserContext();

  React.useEffect(() => {
    const error = getOAuthErrorFromUrl();
    if (error) {
      const errorMessage = OAUTH_ERROR_MESSAGES[error as keyof typeof OAUTH_ERROR_MESSAGES] || OAUTH_ERROR_MESSAGES.default;
      setLoginError(errorMessage);
      clearUrlParams();
    }
  }, []);

  if (!userContext) return null;
  const { setUserInfo } = userContext;

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoginError('');

    if (!validateRequiredFields({ username, password })) {
      setLoginError('Username and password are required');
      return;
    }

    setLoading(true);

    try {
      const data = await AuthService.login(username, password);
      initializeUserSession();
      setUserInfo(data);
      navigate(AUTH_ROUTES.DASHBOARD);
    } catch (error) {
      console.error('Login error:', error);
      setLoginError(error instanceof Error ? error.message : 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  const handleGoogleLogin = () => {
    AuthService.redirectToGoogle();
  };

  const handleGuestLogin = async () => {
    try {
      setLoading(true);
      setLoginError('');

      const data = await AuthService.guestLogin();
      setUserInfo(data);
      navigate(AUTH_ROUTES.DASHBOARD);

    } catch (error) {
      console.error('Guest login error:', error);
      setLoginError('Failed to login as guest. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGithubLogin = () => {
    AuthService.redirectToGithub();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gray-900 dark:bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-xl font-bold text-white">S</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Shiftify</h1>
              <p className="text-gray-600 dark:text-gray-400">Sign in to your account</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Side - Login Form */}
          <div className="space-y-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">
                  Sign In with Password
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={login} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Email or Username
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                      <Input
                        id="username"
                        type="text"
                        placeholder="Enter your email or username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="pl-10 h-12"
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-12 h-12"
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none"
                        disabled={loading}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <div className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      {loginError}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full h-12"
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

                  <div className="text-left">
                    <a
                      href="/forgot-password"
                      className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
                    >
                      Forgot your password?
                    </a>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="text-left">
              <span className="text-sm text-gray-600 dark:text-gray-400">Don't have an account? </span>
              <a
                href="/register"
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold"
              >
                Create one now
              </a>
            </div>
          </div>

          {/* Right Side - Alternative Sign In Options */}
          <div className="space-y-6">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">
                  Quick Sign In Options
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400">
                  Choose your preferred authentication method
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="h-16 flex flex-col items-center justify-center space-y-1"
                  >
                    <Chrome className="h-5 w-5 text-red-500" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Google</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGithubLogin}
                    disabled={loading}
                    className="h-16 flex flex-col items-center justify-center space-y-1"
                  >
                    <Github className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">GitHub</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGuestLogin}
                    disabled={loading}
                    className="h-16 flex flex-col items-center justify-center space-y-1"
                  >
                    <UserCircle className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Guest</span>
                  </Button>
                </div>

                <div className="text-center pt-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Click any option above for quick access
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">New to Shiftify?</h3>
              <p className="text-sm text-blue-800 dark:text-blue-400 mb-3">
                Get started with our powerful scheduling and staff management tools.
              </p>
              <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
                <li>Manage employee schedules efficiently</li>
                <li>Track time and attendance</li>
                <li>Handle leave requests seamlessly</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center space-x-6 text-xs text-gray-500 dark:text-gray-400">
            <a href="/contact" className="hover:text-gray-700 dark:hover:text-gray-300">Contact</a>
            <span>·</span>
            <a href="/privacy" className="hover:text-gray-700 dark:hover:text-gray-300">Privacy</a>
            <span>·</span>
            <a href="/terms" className="hover:text-gray-700 dark:hover:text-gray-300">Terms</a>
          </div>
        </div>
      </div>
    </div>
  );
}
