export const SERVER_URL = process.env.REACT_APP_SERVER_URL || '';
export const API_URL = `${SERVER_URL}/api/v1`;

export const readError = (body: any, fallback: string): string =>
  body?.error?.message || fallback;

const throwApiError = async (response: Response) => {
  const body = await response.json().catch(() => null);
  throw new Error(readError(body, `HTTP ${response.status}`));
};

export const apiCall = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_URL}${url}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });

  if (!response.ok) await throwApiError(response);

  return response.json();
};

export const apiCallWithFormData = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(`${API_URL}${url}`, {
    credentials: 'include',
    ...options
  });

  if (!response.ok) await throwApiError(response);

  return response.json();
};

const PAGE_SIZE = 200;

export const apiGetAll = async <T = any>(url: string, options: RequestInit = {}): Promise<T[]> => {
  const joiner = url.includes('?') ? '&' : '?';
  const items: T[] = [];
  let page = 1;

  while (true) {
    const response = await fetch(`${API_URL}${url}${joiner}page=${page}&limit=${PAGE_SIZE}`, {
      credentials: 'include',
      ...options
    });

    if (!response.ok) await throwApiError(response);

    const rows: T[] = await response.json();
    items.push(...rows);

    const total = Number(response.headers.get('X-Total-Count'));
    if (rows.length < PAGE_SIZE || items.length >= total) return items;
    page += 1;
  }
};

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
