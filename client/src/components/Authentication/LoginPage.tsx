import React, { useState } from 'react';
import { Mail, Lock, LogIn, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';

export default function LoginPage() {
  const { setUserInfo } = useUserContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const navigate = useNavigate();

  async function login(event: any) {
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
      });

      const data = await response.json();

      if (response.ok) {
        setUserInfo(data); // Set user info after successful login
        navigate('/dashboard'); // Redirect to dashboard after login
      } else {
        setLoginError(data.message); // Display server error message
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoginError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-teal-400 to-blue-500">
      <div className="bg-white p-8 rounded-lg shadow-2xl w-96">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Logins</h1>
        <form onSubmit={login} className="space-y-4">
          <div className="relative">
            <Mail className="absolute top-3 left-3 text-gray-400" size={20} />
            <input
              type="text"
              className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-gray-200 outline-none focus:border-blue-500"
              placeholder="Username or Email"
              value={username}
              onChange={(ev) => setUsername(ev.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute top-3 left-3 text-gray-400" size={20} />
            <input
              type="password"
              className="w-full pl-10 pr-3 py-2 rounded-lg border-2 border-gray-200 outline-none focus:border-blue-500"
              placeholder="Password"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
            />
          </div>
          <button
            className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold hover:bg-blue-700"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
          {loginError && (
            <p className="text-red-500 text-sm mt-2 text-center">{loginError}</p>
          )}
        </form>
      </div>
    </div>
  );
}
