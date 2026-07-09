import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { AuthService } from './services';
import { AUTH_ROUTES, PASSWORD_MIN_LENGTH } from './constants';
import { isValidEmail, isValidPassword, passwordsMatch, validateRequiredFields } from './utils';
import RegisterForm, { RegisterFormState } from './RegisterForm';
import RegisterSuccessModal from './RegisterSuccessModal';

const emptyForm: RegisterFormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  bio: '',
  password: '',
  confirmPassword: '',
  role: 'manager'
};

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterFormState>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (field: keyof RegisterFormState, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const register = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const { firstName, lastName, email, password, confirmPassword, phone, bio, role } = form;

    if (!validateRequiredFields({ firstName, lastName, email, password, confirmPassword })) {
      setError('All required fields must be filled');
      return;
    }
    if (!passwordsMatch(password, confirmPassword)) {
      setError('Passwords do not match');
      return;
    }
    if (!isValidPassword(password)) {
      setError(`Password must be at least ${PASSWORD_MIN_LENGTH} characters long`);
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await AuthService.register({ firstName, lastName, email, phone, bio, password, role });
      setShowSuccess(true);
    } catch (err) {
      console.error('Registration error:', err);
      setError(err instanceof Error ? err.message : 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const closeModalAndNavigate = () => {
    setShowSuccess(false);
    navigate(AUTH_ROUTES.LOGIN);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-8 sm:py-12">
      <div className="w-full max-w-2xl space-y-6 sm:space-y-8">
        {/* heading */}
        <div className="text-center space-y-2 sm:space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
            Join Shiftify
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 font-medium">
            Create your account to get started with our platform
          </p>
        </div>

        <Card className="shadow-sm">
          <CardHeader className="space-y-2 pb-4">
            <CardTitle className="text-2xl font-semibold text-center text-gray-900 dark:text-white">
              Create Account
            </CardTitle>
            <CardDescription className="text-center text-gray-600 dark:text-gray-400 text-base">
              Enter your information to create your account
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <RegisterForm
              state={form}
              onChange={handleChange}
              onSubmit={register}
              loading={loading}
              error={error}
              onGoToLogin={() => navigate(AUTH_ROUTES.LOGIN)}
            />
          </CardContent>
        </Card>

        {/* footer */}
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 space-x-4">
          <a href="/contact" className="hover:text-gray-700 dark:hover:text-gray-300 font-medium">Contact</a>
          <span className="text-gray-400 dark:text-gray-600">·</span>
          <a href="/privacy" className="hover:text-gray-700 dark:hover:text-gray-300 font-medium">Privacy</a>
          <span className="text-gray-400 dark:text-gray-600">·</span>
          <a href="/terms" className="hover:text-gray-700 dark:hover:text-gray-300 font-medium">Terms</a>
        </div>
      </div>

      <RegisterSuccessModal open={showSuccess} onContinue={closeModalAndNavigate} />
    </div>
  );
}
