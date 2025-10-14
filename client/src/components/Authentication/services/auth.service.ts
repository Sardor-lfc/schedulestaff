import { API_BASE_URL } from '../constants';

// Add credentials to requests
const getRequestConfig = (options: RequestInit = {}): RequestInit => ({
  credentials: 'include',
  ...options
});

// Handles all auth API calls
export class AuthService {
  // Login with username/password
  static async login(username: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      ...getRequestConfig(),
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Login failed');
    }

    return response.json();
  }

  // Register new user
  static async register(userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    bio?: string;
    password: string;
  }) {
    const fullName = `${userData.firstName} ${userData.lastName}`;

    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      ...getRequestConfig(),
      body: JSON.stringify({
        ...userData,
        fullName,
        username: userData.email,
        authProvider: 'local'
      })
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Registration failed');
    }

    return response.json();
  }

  // Request password reset
  static async forgotPassword(email: string) {
    const response = await fetch(`${API_BASE_URL}/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Failed to send reset email');
    }

    return response.json();
  }

  // Reset password with token
  static async resetPassword(token: string, newPassword: string) {
    const response = await fetch(`${API_BASE_URL}/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token, newPassword })
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Failed to reset password');
    }

    return response.json();
  }

  // Guest login
  static async guestLogin() {
    const response = await fetch(`${API_BASE_URL}/auth/guest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      ...getRequestConfig()
    });

    if (!response.ok) {
      throw new Error('Guest login failed');
    }

    return response.json();
  }

  // OAuth redirects
  static redirectToGoogle() {
    window.location.href = `${API_BASE_URL}/auth/google`;
  }

  static redirectToGithub() {
    window.location.href = `${API_BASE_URL}/auth/github`;
  }
}
