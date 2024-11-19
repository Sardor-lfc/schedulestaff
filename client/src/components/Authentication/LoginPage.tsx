import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';
import CircularProgress from '@mui/material/CircularProgress';
import GoogleIcon from '@mui/icons-material/Google';
import AppleIcon from '@mui/icons-material/Apple';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import GitHubIcon from '@mui/icons-material/GitHub';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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
      const response = await fetch('http://localhost:4000/login', {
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
    window.location.href = 'http://localhost:4000/auth/google';
  };

  const handleAppleLogin = () => {
    window.location.href = 'http://localhost:4000/auth/apple';
  };

  const handleGuestLogin = async () => {
    try {
      setLoading(true);
      setLoginError('');

      const response = await fetch('http://localhost:4000/auth/guest', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        setUserInfo(data);
        navigate('/dashboard');
      } else {
        setLoginError(data.error || 'Guest login failed');
      }
    } catch (error) {
      console.error('Guest login error:', error);
      setLoginError('Failed to login as guest. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGithubLogin = () => {
    window.location.href = 'http://localhost:4000/auth/github';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-500 to-pink-400">
      <div className="bg-white/95 backdrop-blur-sm p-8 md:p-10 rounded-2xl shadow-2xl w-[90%] max-w-[420px] transform transition-all duration-300 hover:shadow-3xl border border-white/20">
        {/* Header Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-indigo-100 p-4 rounded-full mb-4">
            <LoginIcon className="text-indigo-600" sx={{ fontSize: 40 }} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h1>
          <p className="text-gray-500 text-center">Sign in to continue or try as a guest(Your data will be deleted after 24 hours)</p>
        </div>

        {/* Guest Login Button - Moved to top for visibility */}
        <button
          type="button"
          onClick={handleGuestLogin}
          className="w-full mb-6 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg py-3.5 font-semibold hover:from-indigo-600 hover:to-purple-600 transition-all flex items-center justify-center space-x-2 disabled:opacity-70"
          disabled={loading}
        >
          <PersonOutlineIcon className="mr-2" />
          <span>Continue as Guest</span>
        </button>

        <div className="relative flex items-center justify-center mb-6 w-full">
          <div className="border-t w-full border-gray-300"></div>
          <span className="bg-white px-5 text-sm text-gray-500 whitespace-nowrap">or sign in with</span>
          <div className="border-t w-full border-gray-300"></div>
        </div>

        <form onSubmit={login} className="space-y-5">
          <div className="relative group">
            <EmailIcon className="absolute top-3 left-3 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="text"
              className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 outline-none focus:border-indigo-600 transition-colors bg-white/50"
              placeholder="Username or Email"
              value={username}
              onChange={(ev) => setUsername(ev.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="relative group">
            <LockIcon className="absolute top-3 left-3 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
            <input
              type="password"
              className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 outline-none focus:border-indigo-600 transition-colors bg-white/50"
              placeholder="Password"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white rounded-lg py-3.5 font-semibold hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-70"
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={24} className="text-white" />
            ) : (
              <>
                <span>Sign In</span>
                <LoginIcon className="w-5 h-5" />
              </>
            )}
          </button>

          {/* Social Login Buttons */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="flex items-center justify-center space-x-2 bg-white border-2 border-gray-200 rounded-lg py-2.5 hover:bg-gray-50 transition-colors group"
              disabled={loading}
            >
              <GoogleIcon className="text-red-500 group-hover:scale-110 transition-transform" />
              <span className="text-sm text-gray-600">Google</span>
            </button>

            <button
              type="button"
              onClick={handleGithubLogin}
              className="flex items-center justify-center space-x-2 bg-white border-2 border-gray-200 rounded-lg py-2.5 hover:bg-gray-50 transition-colors group"
              disabled={loading}
            >
              <GitHubIcon className="text-gray-800 group-hover:scale-110 transition-transform" />
              <span className="text-sm text-gray-600">GitHub</span>
            </button>
          </div>

          {loginError && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center animate-shake">
              {loginError}
            </div>
          )}
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <a href="/register" className="text-indigo-600 hover:underline font-medium">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
