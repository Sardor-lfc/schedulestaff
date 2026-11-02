import { API_BASE_URL, AUTH_ROUTES } from '../constants';
import { readError } from '../../../utils/api';
import { RegisterData } from '../types';

// attaches credentials cookie to every request
const getRequestConfig = (options: RequestInit = {}): RequestInit => ({
  credentials: 'include',
  ...options
});

export class AuthService {
  static async login(username: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      ...getRequestConfig(),
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(readError(data, 'Login failed'));
    }

    return response.json();
  }

  static async register(userData: RegisterData) {
    const fullName = `${userData.firstName} ${userData.lastName}`;

    const response = await fetch(`${API_BASE_URL}/auth/register`, {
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
      const data = await response.json().catch(() => null);
      throw new Error(readError(data, 'Registration failed'));
    }

    return response.json();
  }

  static async forgotPassword(email: string) {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      ...getRequestConfig(),
      body: JSON.stringify({ email })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(readError(data, 'Failed to send reset email'));
    }

    return response.json();
  }

  static async resetPassword(token: string, newPassword: string) {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      ...getRequestConfig(),
      body: JSON.stringify({ token, newPassword })
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(readError(data, 'Failed to reset password'));
    }

    return response.json();
  }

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

  static redirectToGoogle() {
    window.location.href = AUTH_ROUTES.GOOGLE_AUTH;
  }

  static redirectToGithub() {
    window.location.href = AUTH_ROUTES.GITHUB_AUTH;
  }
}
