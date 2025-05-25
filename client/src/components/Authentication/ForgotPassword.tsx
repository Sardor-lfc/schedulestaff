import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmailIcon from '@mui/icons-material/Email';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SendIcon from '@mui/icons-material/Send';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CircularProgress from '@mui/material/CircularProgress';
import LockResetIcon from '@mui/icons-material/LockReset';

// Add fonts
import '@fontsource/inter';
import '@fontsource/poppins';
import '@fontsource/poppins/600.css';
import '@fontsource/inter/500.css';

// Import animations
import '../../styles/animations.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!email) {
      setError('Email is required');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message);
        setEmailSent(true);
      } else {
        setError(data.message || 'Failed to send reset email');
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center font-inter bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-teal-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-green-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-8">
            <div className="bg-white/30 backdrop-blur-sm p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-xl">
              <CheckCircleIcon className="text-green-600" sx={{ fontSize: 40 }} />
            </div>
            <h1 className="text-4xl font-bold text-green-600 mb-2 font-poppins">Email Sent!</h1>
            <p className="text-gray-600 text-lg font-inter">Check your inbox</p>
          </div>

          <div className="bg-white/80 backdrop-blur-lg p-8 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/40">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 font-poppins">Reset Link Sent</h2>
              <p className="text-gray-600 mb-6 font-inter">
                {message}
              </p>
              <p className="text-sm text-gray-500 mb-6 font-inter">
                Didn't receive the email? Check your spam folder or try again.
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setEmailSent(false);
                    setEmail('');
                    setMessage('');
                  }}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-2.5 rounded-lg hover:from-green-700 hover:to-emerald-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all flex items-center justify-center font-poppins font-semibold shadow-lg shadow-green-500/30"
                >
                  <SendIcon className="mr-2 w-5 h-5" />
                  Send Another Email
                </button>
                
                <button
                  onClick={() => navigate('/login')}
                  className="w-full bg-gray-100 text-gray-700 py-2.5 rounded-lg hover:bg-gray-200 transition-all flex items-center justify-center font-inter border border-gray-200"
                >
                  <ArrowBackIcon className="mr-2 w-5 h-5" />
                  Back to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center font-inter bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-0 left-0 w-96 h-96 bg-cyan-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-teal-100 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo and Header Section */}
        <div className="text-center mb-8">
          <div className="bg-white/30 backdrop-blur-sm p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center shadow-xl">
            <LockResetIcon className="text-cyan-600" sx={{ fontSize: 40 }} />
          </div>
          <h1 className="text-4xl font-bold text-cyan-600 mb-2 font-poppins">Forgot Password?</h1>
          <p className="text-gray-600 text-lg font-inter">No worries, we'll help you reset it</p>
        </div>

        <div className="bg-white/80 backdrop-blur-lg p-8 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/40">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center mb-6">
              <p className="text-gray-600 font-inter">
                Enter your email address and we'll send you a link to reset your password.
              </p>
            </div>

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 font-poppins">
                Email Address
              </label>
              <div className="relative">
                <EmailIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 font-inter bg-white/50 backdrop-blur-sm"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(ev) => setEmail(ev.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Send Reset Link Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-2.5 rounded-lg hover:from-cyan-700 hover:to-blue-700 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 transition-all flex items-center justify-center font-poppins font-semibold shadow-lg shadow-cyan-500/30"
              disabled={loading}
            >
              {loading ? (
                <CircularProgress size={24} className="text-white" />
              ) : (
                <>
                  <SendIcon className="w-5 h-5 mr-2" />
                  <span>Send Reset Link</span>
                </>
              )}
            </button>

            {/* Back to Login */}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full bg-gray-100 text-gray-700 py-2.5 rounded-lg hover:bg-gray-200 transition-all flex items-center justify-center font-inter border border-gray-200"
            >
              <ArrowBackIcon className="mr-2 w-5 h-5" />
              Back to Login
            </button>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center font-inter border border-red-100">
                {error}
              </div>
            )}

            {/* Success Message */}
            {message && !emailSent && (
              <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm text-center font-inter border border-green-100">
                {message}
              </div>
            )}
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
    </div>
  );
}
