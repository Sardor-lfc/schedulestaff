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

// Add this at the top of your file to import the fonts
import '@fontsource/inter';
import '@fontsource/poppins';
import '@fontsource/poppins/600.css'; // Semi-bold
import '@fontsource/inter/500.css'; // Medium

// Import animations
import '../../styles/animations.css';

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
     const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/login`, {
      //const response = await fetch("http://localhost:4000/login", {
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

  const handleAppleLogin = () => {
    window.location.href = `${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/auth/apple`;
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
    <div className="min-h-screen flex flex-col items-center justify-center font-inter bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 relative overflow-hidden transition-all duration-500" 
         style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)' }}>
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-pink-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo and Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-indigo-600 mb-2 font-poppins" style={{ color: 'var(--text-color)' }}>Shiftify</h1>
          <h2 className="text-2xl font-poppins font-semibold" style={{ color: 'var(--text-color)' }}>Welcome back!</h2>
          <p className="text-sm font-inter mt-2 opacity-80" style={{ color: 'var(--text-color)' }}>Good to see you again</p>
        </div>

        <div className="backdrop-blur-lg p-8 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-300" 
             style={{ 
               backgroundColor: 'var(--bg-color)', 
               borderColor: 'var(--border-color)',
               borderWidth: '1px'
             }}>
          <form onSubmit={login} className="space-y-6">
            {/* Email/Username Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1 font-poppins" style={{ color: 'var(--text-color)' }}>
                Email or Username
              </label>
              <div className="relative">
                <EmailIcon className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-color)', opacity: 0.6 }} />
                <input
                  id="email"
                  type="text"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-inter backdrop-blur-sm transition-all duration-300"
                  style={{ 
                    backgroundColor: 'var(--bg-color)', 
                    color: 'var(--text-color)',
                    borderColor: 'var(--border-color)',
                    borderWidth: '1px'
                  }}
                  placeholder="Enter your email or username"
                  value={username}
                  onChange={(ev) => setUsername(ev.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1 font-poppins" style={{ color: 'var(--text-color)' }}>
                Password
              </label>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-color)', opacity: 0.6 }} />
                <input
                  id="password"
                  type="password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-inter backdrop-blur-sm transition-all duration-300"
                  style={{ 
                    backgroundColor: 'var(--bg-color)', 
                    color: 'var(--text-color)',
                    borderColor: 'var(--border-color)',
                    borderWidth: '1px'
                  }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(ev) => setPassword(ev.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-2.5 rounded-lg hover:from-indigo-700 hover:to-violet-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all flex items-center justify-center font-poppins font-semibold shadow-lg shadow-indigo-500/30"
              disabled={loading}
            >
              {loading ? (
                <CircularProgress size={24} className="text-white" />
              ) : (
                <>
                  <LoginIcon className="w-5 h-5 mr-2" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            {/* Links Section */}
            <div className="flex items-center justify-between text-sm font-inter">
              <a href="/register" className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200">
                Don't have an account?
              </a>
              <a href="/forgot-password" className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200">
                Forgot Password?
              </a>
            </div>

            {loginError && (
              <div className="p-3 rounded-lg text-sm text-center font-inter border transition-all duration-300" 
                   style={{ 
                     backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                     color: '#ef4444',
                     borderColor: 'rgba(239, 68, 68, 0.3)'
                   }}>
                {loginError}
              </div>
            )}

            {/* Social Login Section */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t" style={{ borderColor: 'var(--border-color)' }}></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 text-sm font-inter" style={{ backgroundColor: 'var(--bg-color)', color: 'var(--text-color)', opacity: 0.7 }}>Or continue with</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="flex items-center justify-center px-4 py-2.5 rounded-lg hover:shadow-md transition-all font-inter backdrop-blur-sm"
                style={{ 
                  backgroundColor: 'var(--bg-color)', 
                  borderColor: 'var(--border-color)',
                  borderWidth: '1px',
                  color: 'var(--text-color)'
                }}
                disabled={loading}
              >
                <GoogleIcon className="text-red-500 mr-2" />
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={handleGithubLogin}
                className="flex items-center justify-center px-4 py-2.5 rounded-lg hover:shadow-md transition-all font-inter backdrop-blur-sm"
                style={{ 
                  backgroundColor: 'var(--bg-color)', 
                  borderColor: 'var(--border-color)',
                  borderWidth: '1px',
                  color: 'var(--text-color)'
                }}
                disabled={loading}
              >
                <GitHubIcon className="mr-2" style={{ color: 'var(--text-color)' }} />
                <span>GitHub</span>
              </button>
            </div>

            {/* Guest Login */}
            <button
              type="button"
              onClick={handleGuestLogin}
              className="w-full mt-4 py-2.5 rounded-lg hover:shadow-md transition-all flex items-center justify-center font-inter"
              style={{ 
                backgroundColor: 'var(--bg-color)', 
                borderColor: 'var(--border-color)',
                borderWidth: '1px',
                color: 'var(--text-color)'
              }}
              disabled={loading}
            >
              <PersonOutlineIcon className="mr-2" />
              <span>Continue as Guest</span>
            </button>
          </form>
        </div>

        {/* Footer Links */}
        <div className="mt-8 flex justify-center space-x-4 text-sm font-inter" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
          <a href="/contact" className="hover:opacity-100 transition-opacity duration-200">Contact</a>
          <span>•</span>
          <a href="/privacy" className="hover:opacity-100 transition-opacity duration-200">Privacy Policy</a>
          <span>•</span>
          <a href="/terms" className="hover:opacity-100 transition-opacity duration-200">Terms & Conditions</a>
        </div>
      </div>
    </div>
  );
}
