import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { apiGet, apiPost } from '../../utils/api';
import { useUserContext } from '../../UserContext';

interface Preview {
  name: string;
  company: string;
  position: string;
}

function AcceptInvitePage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const context = useUserContext();

  const [preview, setPreview] = useState<Preview | null>(null);
  const [checking, setChecking] = useState(true);
  const [invalid, setInvalid] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      setInvalid('No invite token in the link.');
      setChecking(false);
      return;
    }
    apiGet(`/auth/invite/${token}`)
      .then((data) => setPreview(data))
      .catch((e) => setInvalid(e.message))
      .finally(() => setChecking(false));
  }, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.trim().length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await apiPost('/auth/accept-invite', { token, username: username.trim(), password });
      context?.setUserInfo(user);
      navigate('/me/schedule');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg p-8">
        {checking && <p className="text-gray-500">Checking your invite...</p>}

        {!checking && invalid && (
          <div className="text-center">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Invite not valid</h1>
            <p className="text-gray-500 mb-4">{invalid}</p>
            <Link to="/login" className="text-blue-600 font-semibold hover:underline">
              Go to login
            </Link>
          </div>
        )}

        {!checking && preview && (
          <>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome, {preview.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              Set up your login for {preview.company || 'your team'}
              {preview.position ? ` · ${preview.position}` : ''}. You'll see your shifts and be able to
              clock in.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Username
                </label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoFocus
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="mt-1 text-xs text-gray-400">At least 8 characters.</p>
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting ? 'Setting up...' : 'Create my login'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default AcceptInvitePage;
