import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CircularProgress from '@mui/material/CircularProgress';
import HowToRegIcon from '@mui/icons-material/HowToReg';

// Add fonts
import '@fontsource/inter';
import '@fontsource/poppins';
import '@fontsource/poppins/600.css';
import '@fontsource/inter/500.css';

// Import animations
import '../../styles/animations.css';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  async function register(event: React.FormEvent) {
    event.preventDefault();

    if (!fullName || !username || !password) {
      alert('All fields are required');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/register`, {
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
        setIsModalOpen(true);
      } else {
        const errorData = await response.json();
        alert('Registration Failed: ' + errorData.message);
      }
    } catch (error) {
      console.error('Registration error:', error);
      alert('Registration Failed');
    } finally {
      setLoading(false);
    }
  }

  function closeModalAndNavigate() {
    setIsModalOpen(false);
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center font-inter bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-0 right-0 w-96 h-96 bg-fuchsia-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-violet-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo and Header Section */}
        <div className="text-center mb-8">
          <div className="bg-white/30 backdrop-blur-sm p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-xl">
            <HowToRegIcon className="text-purple-600" sx={{ fontSize: 40 }} />
          </div>
          <h1 className="text-4xl font-bold text-purple-600 mb-2 font-poppins">Join Shiftify</h1>
          <p className="text-gray-600 text-lg font-inter">Create your account today</p>
        </div>

        <div className="bg-white/80 backdrop-blur-lg p-8 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/40">
          <form onSubmit={register} className="space-y-6">
            {/* Full Name Field */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1 font-poppins">
                Full Name
              </label>
              <div className="relative">
                <PersonIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="fullName"
                  type="text"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-inter bg-white/50 backdrop-blur-sm"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(ev) => setFullName(ev.target.value)}
                />
              </div>
            </div>

            {/* Username/Email Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1 font-poppins">
                Username or Email
              </label>
              <div className="relative">
                <EmailIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="username"
                  type="text"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-inter bg-white/50 backdrop-blur-sm"
                  placeholder="Enter your username or email"
                  value={username}
                  onChange={(ev) => setUsername(ev.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1 font-poppins">
                Password
              </label>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-inter bg-white/50 backdrop-blur-sm"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(ev) => setPassword(ev.target.value)}
                  autoComplete="new-password"
                />
              </div>
            </div>

            {/* Register Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white py-2.5 rounded-lg hover:from-purple-700 hover:to-fuchsia-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all flex items-center justify-center font-poppins font-semibold shadow-lg shadow-purple-500/30"
              disabled={loading}
            >
              {loading ? (
                <CircularProgress size={24} className="text-white" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowForwardIcon className="ml-2 w-5 h-5" />
                </>
              )}
            </button>

            <div className="text-center text-gray-600 font-inter">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-purple-600 hover:text-purple-700 font-semibold transition-colors"
              >
                Sign in here
              </button>
            </div>
          </form>
        </div>

        {/* Footer Links */}
        <div className="mt-8 flex justify-center space-x-4 text-sm text-gray-600 font-inter">
          <a href="/contact" className="hover:text-gray-800 transition-colors">Contact</a>
          <span>•</span>
          <a href="/privacy" className="hover:text-gray-800 transition-colors">Privacy Policy</a>
          <span>•</span>
          <a href="/terms" className="hover:text-gray-800 transition-colors">Terms & Conditions</a>
        </div>
      </div>

      {/* Success Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 max-w-md w-full mx-4 transform transition-all hover:scale-[1.02] shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
            <div className="flex justify-center">
              <div className="bg-green-100 rounded-full p-3">
                <CheckCircleIcon className="text-green-500" sx={{ fontSize: 60 }} />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center mt-4 text-gray-800 font-poppins">Welcome to Shiftify!</h2>
            <p className="text-center text-gray-600 mt-2 font-inter">
              Your account has been created successfully. Let's get started!
            </p>
            <div className="flex justify-center mt-6">
              <button
                onClick={closeModalAndNavigate}
                className="bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white py-3 px-8 rounded-lg font-semibold hover:from-purple-700 hover:to-fuchsia-700 transition-all flex items-center font-poppins shadow-lg shadow-purple-500/30"
              >
                Continue to Login
                <ArrowForwardIcon className="ml-2" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
