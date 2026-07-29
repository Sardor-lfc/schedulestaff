// Utility for making authenticated API calls
export const apiCall = async (url: string, options: RequestInit = {}) => {
  const serverUrl = process.env.REACT_APP_SERVER_URL || '';

  const response = await fetch(`${serverUrl}${url}`, {
    credentials: 'include', // Always include authentication cookies
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

// For multipart/form-data requests (file uploads)
export const apiCallWithFormData = async (url: string, options: RequestInit = {}) => {
  const serverUrl = process.env.REACT_APP_SERVER_URL || '';

  const response = await fetch(`${serverUrl}${url}`, {
    credentials: 'include', // Always include authentication cookies
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

// Quick helpers for common HTTP methods
export const apiGet = (url: string) => apiCall(url);

export const apiPost = (url: string, data: any) =>
  apiCall(url, {
    method: 'POST',
    body: JSON.stringify(data)
  });

export const apiPut = (url: string, data: any) =>
  apiCall(url, {
    method: 'PUT',
    body: JSON.stringify(data)
  });

// data is optional - account deletion sends the current password with it, so the
// server can re-check who's asking before it wipes everything
export const apiDelete = (url: string, data?: any) =>
  apiCall(url, {
    method: 'DELETE',
    ...(data === undefined ? {} : { body: JSON.stringify(data) })
  });