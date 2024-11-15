import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';
import CircularProgress from '@mui/material/CircularProgress';

export default function LoginPage() {
  const { setUserInfo } = useUserContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();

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
        credentials: 'include', // Add this to handle cookies properly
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-blue-400 to-blue-300">
      <div className="bg-white p-10 rounded-xl shadow-2xl w-[420px] transform transition-all hover:scale-[1.02]">
        <div className="flex flex-col items-center mb-8">
          <LoginIcon className="text-blue-600 mb-4" sx={{ fontSize: 40 }} />
          <h1 className="text-3xl font-bold text-gray-800">Welcome Back</h1>
          <p className="text-gray-500 mt-2">Please sign in to continue</p>
        </div>

        <form onSubmit={login} className="space-y-6">
          <div className="relative group">
            <EmailIcon className="absolute top-3 left-3 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
            <input
              type="text"
              className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 outline-none focus:border-blue-600 transition-colors"
              placeholder="Username or Email"
              value={username}
              onChange={(ev) => setUsername(ev.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="relative group">
            <LockIcon className="absolute top-3 left-3 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
            <input
              type="password"
              className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 outline-none focus:border-blue-600 transition-colors"
              placeholder="Password"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white rounded-lg py-3.5 font-semibold hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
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

          {loginError && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
              {loginError}
            </div>
          )}
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <a href="/register" className="text-blue-600 hover:underline font-medium">
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
