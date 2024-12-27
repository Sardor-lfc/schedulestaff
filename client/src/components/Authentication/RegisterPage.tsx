import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CircularProgress from '@mui/material/CircularProgress';
import HowToRegIcon from '@mui/icons-material/HowToReg';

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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-blue-400 to-blue-300">
      <div className="bg-white p-10 rounded-xl shadow-2xl w-[420px] transform transition-all hover:scale-[1.02]">
        <div className="flex flex-col items-center mb-8">
          <HowToRegIcon className="text-blue-600 mb-4" sx={{ fontSize: 40 }} />
          <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
          <p className="text-gray-500 mt-2">Please fill in your details</p>
        </div>

        <form onSubmit={register} className="space-y-6">
          <div className="relative group">
            <PersonIcon className="absolute top-3 left-3 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
            <input
              type="text"
              className="w-full pl-11 pr-4 py-3 rounded-lg border-2 border-gray-200 outline-none focus:border-blue-600 transition-colors"
              placeholder="Full Name"
              value={fullName}
              onChange={(ev) => setFullName(ev.target.value)}
            />
          </div>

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
              autoComplete="new-password"
            />
          </div>

          <button
            className="w-full bg-blue-600 text-white rounded-lg py-3 font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-300 flex items-center justify-center"
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={24} className="text-white" />
            ) : (
              <>
                Register
                <ArrowForwardIcon className="ml-2" />
              </>
            )}
          </button>

          <div className="text-center text-gray-600">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Login here
            </button>
          </div>
        </form>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl p-8 max-w-md w-full mx-4 transform transition-all hover:scale-[1.02]">
            <div className="flex justify-center">
              <CheckCircleIcon className="text-green-500" sx={{ fontSize: 60 }} />
            </div>
            <h2 className="text-2xl font-bold text-center mt-4 text-gray-800">Registration Successful!</h2>
            <p className="text-center text-gray-600 mt-2">
              Your account has been created successfully. Please login to continue.
            </p>
            <div className="flex justify-center mt-6">
              <button
                onClick={closeModalAndNavigate}
                className="bg-blue-600 text-white py-3 px-8 rounded-lg font-semibold hover:bg-blue-700 transition duration-300 flex items-center"
              >
                Go to Login
                <ArrowForwardIcon className="ml-2" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
