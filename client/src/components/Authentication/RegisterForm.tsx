import React from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Loader2, User, Mail, Lock, ArrowRight, AlertCircle, Phone, FileText } from 'lucide-react';
import { PASSWORD_MIN_LENGTH } from './constants';

export interface RegisterFormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  bio: string;
  password: string;
  confirmPassword: string;
  role: string;
}

interface Props {
  state: RegisterFormState;
  onChange: (field: keyof RegisterFormState, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  error: string;
  onGoToLogin: () => void;
}

const RegisterForm = ({ state, onChange, onSubmit, loading, error, onGoToLogin }: Props) => {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <Label htmlFor="firstName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            First Name *
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <Input
              id="firstName"
              type="text"
              placeholder="Your first name"
              value={state.firstName}
              onChange={(e) => onChange('firstName', e.target.value)}
              className="pl-10 h-12"
              disabled={loading}
              required
            />
          </div>
        </div>
        <div className="space-y-3">
          <Label htmlFor="lastName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Last Name *
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <Input
              id="lastName"
              type="text"
              placeholder="Your last name"
              value={state.lastName}
              onChange={(e) => onChange('lastName', e.target.value)}
              className="pl-10 h-12"
              disabled={loading}
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Label htmlFor="email" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Email Address *
        </Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <Input
            id="email"
            type="email"
            placeholder="your.email@example.com"
            value={state.email}
            onChange={(e) => onChange('email', e.target.value)}
            className="pl-10 h-12"
            disabled={loading}
            autoComplete="email"
            required
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          This will be used for login and notifications
        </p>
      </div>

      <div className="space-y-3">
        <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Phone Number
        </Label>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
          <Input
            id="phone"
            type="tel"
            placeholder="+1 (555) 123-4567"
            value={state.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            className="pl-10 h-12"
            disabled={loading}
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Optional: For account recovery and notifications
        </p>
      </div>

      <div className="space-y-3">
        <Label htmlFor="bio" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Bio</Label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
          <textarea
            id="bio"
            placeholder="Tell us a bit about yourself..."
            value={state.bio}
            onChange={(e) => onChange('bio', e.target.value)}
            className="pl-10 min-h-[100px] w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:ring-offset-2 resize-none"
            disabled={loading}
            rows={4}
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Optional: Brief description about yourself
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <Label htmlFor="password" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Password *
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <Input
              id="password"
              type="password"
              placeholder="Create password"
              value={state.password}
              onChange={(e) => onChange('password', e.target.value)}
              className="pl-10 h-12"
              disabled={loading}
              autoComplete="new-password"
              required
            />
          </div>
        </div>
        <div className="space-y-3">
          <Label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Confirm Password *
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Confirm password"
              value={state.confirmPassword}
              onChange={(e) => onChange('confirmPassword', e.target.value)}
              className="pl-10 h-12"
              disabled={loading}
              autoComplete="new-password"
              required
            />
          </div>
        </div>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Password must be at least {PASSWORD_MIN_LENGTH} characters long
      </p>

      <div className="space-y-3">
        <Label htmlFor="role" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Account Type
        </Label>
        <select
          id="role"
          value={state.role}
          onChange={(e) => onChange('role', e.target.value)}
          className="h-12 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 text-sm text-gray-900 dark:text-white focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
          disabled={loading}
        >
          <option value="manager">Manager - schedule, employees, HR, broadcast</option>
          <option value="employee">Employee - view schedule, chat, raise shift issues</option>
          <option value="admin">Admin - full access</option>
        </select>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Sets what you can do in the app. Managers and admins run scheduling; employees
          get a read-only view plus chat and shift comments.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg font-medium">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <Button type="submit" className="w-full h-12" disabled={loading}>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating account...
          </>
        ) : (
          <>
            Create Account
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>

      <div className="text-center pt-2 space-y-2">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoToLogin}
            className="font-semibold text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-300"
          >
            Sign in here
          </button>
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">Fields marked with * are required</p>
      </div>
    </form>
  );
};

export default RegisterForm;
