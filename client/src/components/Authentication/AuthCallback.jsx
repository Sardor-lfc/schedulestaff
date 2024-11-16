import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserContext } from '../../UserContext';

function AuthCallback() {
  const navigate = useNavigate();
  const context = useUserContext();
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleCallback = async () => {
      if (!context) return;
      
      try {
        const params = new URLSearchParams(window.location.search);
        const userData = {
          id: params.get('id'),
          username: params.get('username'),
          fullName: params.get('fullName'),
          email: params.get('email'),
          profilePicture: params.get('profilePicture')
        };

        if (userData.id && userData.username) {
          context.setUserInfo(userData);
          navigate('/dashboard', { replace: true });
          return;
        }

        setError('Invalid authentication data');
        setTimeout(() => navigate('/login', { replace: true }), 3000);
      } catch (err) {
        setError('Authentication failed');
        setTimeout(() => navigate('/login', { replace: true }), 3000);
      }
    };

    handleCallback();
  }, [navigate, context]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-red-600 mb-2">Authentication Error</h2>
          <p className="text-gray-600">{error}</p>
          <p className="text-gray-500 mt-2">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Authenticating...</h2>
        <p className="text-gray-600">Please wait while we complete your sign-in.</p>
      </div>
    </div>
  );
}

export default AuthCallback; 