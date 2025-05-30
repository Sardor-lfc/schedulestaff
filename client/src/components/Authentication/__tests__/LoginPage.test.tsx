/// <reference types="@testing-library/jest-dom" />
import '../../../jest.setup';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { useUserContext } from '../../../UserContext';
import LoginPage from '../LoginPage';
import '@testing-library/jest-dom';

// Create a mock context
const mockContext = {
  userInfo: null,
  setUserInfo: jest.fn()
};

// Mock the useUserContext hook
jest.mock('../../../UserContext', () => ({
  useUserContext: () => mockContext
}));

// Mock the fetch function
global.fetch = jest.fn();

// Mock window.location
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Helper function to wrap component with required providers
const renderLoginPage = () => {
  return render(
    <BrowserRouter>
      <LoginPage />
    </BrowserRouter>
  );
};

describe('LoginPage Component', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('renders login form with all necessary elements', () => {
    renderLoginPage();

    // Check for main elements
    expect(screen.getByText('Shiftify')).toBeInTheDocument();
    expect(screen.getByText('Welcome back!')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your email or username')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();

    // Check for social login buttons
    expect(screen.getByRole('button', { name: /google/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /github/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue as guest/i })).toBeInTheDocument();

    // Check for links
    expect(screen.getByText("Don't have an account?")).toBeInTheDocument();
    expect(screen.getByText('Forgot Password?')).toBeInTheDocument();
  });

  it('shows validation error when submitting empty form', async () => {
    renderLoginPage();
    
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    fireEvent.click(submitButton);

    expect(screen.getByText('Username and password are required')).toBeInTheDocument();
  });

  it('handles successful login', async () => {
    const mockResponse = { id: '1', username: 'testuser', fullName: 'Test User' };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    renderLoginPage();

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText('Enter your email or username'), {
      target: { value: 'testuser' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'password123' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        `${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/login`,
        expect.any(Object)
      );
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('handles failed login', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Invalid credentials' }),
    });

    renderLoginPage();

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText('Enter your email or username'), {
      target: { value: 'wronguser' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'wrongpass' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  it('handles network error during login', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    renderLoginPage();

    // Fill in the form
    fireEvent.change(screen.getByPlaceholderText('Enter your email or username'), {
      target: { value: 'testuser' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'password123' },
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Network error. Please check your connection.')).toBeInTheDocument();
    });
  });

  it('handles guest login correctly', async () => {
    const mockGuestResponse = { id: '2', username: 'guest', fullName: 'Guest User' };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockGuestResponse,
    });

    renderLoginPage();

    // Click guest login button
    fireEvent.click(screen.getByRole('button', { name: /continue as guest/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:4000/auth/guest',
        expect.any(Object)
      );
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('redirects to correct URLs for social logins', () => {
    // Mock window.location
    const originalLocation = window.location;
    delete (window as any).location;
    window.location = { ...originalLocation, href: '' };

    renderLoginPage();

    // Test Google login
    fireEvent.click(screen.getByRole('button', { name: /google/i }));
    expect(window.location.href).toBe('http://localhost:4000/auth/google');

    // Test GitHub login
    fireEvent.click(screen.getByRole('button', { name: /github/i }));
    expect(window.location.href).toBe('http://localhost:4000/auth/github');

    // Restore original window.location
    window.location = originalLocation;
  });
}); 