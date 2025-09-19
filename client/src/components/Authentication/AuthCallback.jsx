import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUserContext } from '../../UserContext';

function AuthCallback() {
  const navigate = useNavigate();
  const location = useLocation();
  const context = useUserContext();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      if (!context) return;

      try {
        const params = new URLSearchParams(window.location.search);

        // Check for error parameters first
        const errorParam = params.get('error');
        if (errorParam) {
          let errorMessage;
          switch (errorParam) {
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
          setError(errorMessage);
          setLoading(false);
          setTimeout(() => navigate('/login', { replace: true }), 4000);
          return;
        }

        const userData = {
          id: params.get('id'),
          username: params.get('username'),
          fullName: params.get('fullName'),
          email: params.get('email'),
          profilePicture: params.get('profilePicture'),
          provider: params.get('provider')
        };

        if (userData.id && userData.username) {
          // Add provider information to context
          const userWithProvider = {
            ...userData,
            authProvider: userData.provider || 'unknown'
          };

          context.setUserInfo(userWithProvider);

          // Verify authentication with server to ensure session/cookie is valid
          try {
            const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL || 'http://localhost:4000'}/auth/check`, {
              credentials: 'include',
              headers: {
                'Accept': 'application/json',
              }
            });

            if (response.ok) {
              const authData = await response.json();
              if (authData.isAuthenticated) {
                // Update context with server-verified user data
                context.setUserInfo(authData.user);
                setLoading(false);

                // Add a small delay to show success state
                setTimeout(() => {
                  navigate('/dashboard', { replace: true });
                }, 1000);
                return;
              }
            }
          } catch (authError) {
            console.error('Auth verification error:', authError);
          }

          // If server verification fails, still proceed but log the issue
          console.warn('Server auth verification failed, proceeding with URL data');
          setLoading(false);
          setTimeout(() => {
            navigate('/dashboard', { replace: true });
          }, 1000);
          return;
        }

        setError('Invalid authentication data received');
        setLoading(false);
        setTimeout(() => navigate('/login', { replace: true }), 3000);
      } catch (err) {
        console.error('Auth callback error:', err);
        setError('Authentication processing failed');
        setLoading(false);
        setTimeout(() => navigate('/login', { replace: true }), 3000);
      }
    };

    handleCallback();
  }, [navigate, location, context]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
          <div className="mb-4">
            <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-red-600 mb-2">Authentication Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <p className="text-gray-500 text-sm">Redirecting to login in a few seconds...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
          <div className="mb-4">
            <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          </div>
          <h2 className="text-2xl font-semibold mb-2 text-slate-900">Authenticating...</h2>
          <p className="text-gray-600">Please wait while we complete your sign-in.</p>
        </div>
      </div>
    );
  }

  // Success state
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
      <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
        <div className="mb-4">
          <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-semibold mb-2 text-green-600">Authentication Successful!</h2>
        <p className="text-gray-600">Redirecting to your dashboard...</p>
      </div>
    </div>
  );
}

export default AuthCallback; 