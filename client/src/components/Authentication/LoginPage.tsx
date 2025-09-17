import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Loader2, Mail, Lock, Github, Eye, EyeOff } from 'lucide-react';
import GoogleIcon from '@mui/icons-material/Google';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 px-4 py-12 font-geist">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-display font-bold tracking-tight text-slate-900 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 bg-clip-text text-transparent">
            ScheduleStaff
          </h1>
          <p className="text-base font-body text-slate-600 font-medium">
            Sign in to your account to continue
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-slate-200 shadow-xl shadow-slate-200/50 backdrop-blur-sm bg-white/80">
          <CardHeader className="space-y-2 pb-4">
            <CardTitle className="text-2xl font-display font-semibold text-center text-slate-900">
              Welcome back
            </CardTitle>
            <CardDescription className="text-center font-body text-slate-600 text-base">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <form onSubmit={login} className="space-y-4">
              {/* Email/Username Field */}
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
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-12 h-12 border-slate-300 focus:border-slate-500 focus:ring-slate-500 font-body text-slate-900 placeholder:text-slate-400 transition-all duration-200"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors duration-200 focus:outline-none focus:text-slate-600"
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
                <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg font-body font-medium">
                  {loginError}
                </div>
              )}

              {/* Sign In Button */}
              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white font-manrope font-semibold text-base shadow-lg shadow-slate-900/25 transition-all duration-200"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span className="font-body">Signing in...</span>
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-300" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-slate-500 font-manrope font-medium tracking-wide">Or continue with</span>
              </div>
            </div>

            {/* Social Login Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="h-12 border-slate-300 hover:bg-slate-50 hover:border-slate-400 font-body font-medium transition-all duration-200"
              >
                <GoogleIcon className="mr-2 h-4 w-4 text-red-500" />
                Google
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleGithubLogin}
                disabled={loading}
                className="h-12 border-slate-300 hover:bg-slate-50 hover:border-slate-400 font-body font-medium transition-all duration-200"
              >
                <Github className="mr-2 h-4 w-4" />
                GitHub
              </Button>
            </div>

            {/* Guest Login */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGuestLogin}
              disabled={loading}
              className="w-full h-12 border-slate-300 hover:bg-slate-50 hover:border-slate-400 font-body font-medium transition-all duration-200"
            >
              <PersonOutlineIcon className="mr-2 h-4 w-4" />
              Continue as Guest
            </Button>

            {/* Footer Links */}
            <div className="flex flex-col space-y-3 text-center pt-2">
              <div className="flex items-center justify-center space-x-4 text-slate-600">
                <a 
                  href="/register" 
                  className="font-manrope font-semibold text-slate-900 hover:text-slate-700 transition-colors text-sm"
                >
                  Create account
                </a>
                <span className="text-slate-400">•</span>
                <a 
                  href="/forgot-password" 
                  className="font-manrope font-semibold text-slate-900 hover:text-slate-700 transition-colors text-sm"
                >
                  Forgot password?
                </a>
              </div>
            </div>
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
    </div>
  );
}