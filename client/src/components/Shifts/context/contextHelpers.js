export const apiCall = async (url, options = {}) => {
  const response = await fetch(`${process.env.REACT_APP_SERVER_URL || ''}${url}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Network error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

// same as apiCall but swallows failures and returns the fallback instead,
// so a single bad request doesnt blow up the initial page load
export const safeApiCall = async (url, options = {}, fallback = null) => {
  try {
    return await apiCall(url, options);
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.warn(`API call to ${url} failed:`, err);
    }
    return fallback;
  }
};

// the API stores shifts with _id/company, the calendar wants id/label
export const transformShift = (shift) => ({
  ...shift,
  id: shift._id,
  label: shift.company || 'Work'
});

export function savedEventsReducer(state, { type, payload }) {
  switch (type) {
    case 'set':
      return payload;
    case 'push':
      return [...state, payload];
    case 'pushMany':
      return [...state, ...payload];
    case 'update':
      return state.map((evt) => (evt.id === payload.id ? payload : evt));
    case 'delete':
      return state.filter((evt) => evt.id !== payload.id);
    default:
      throw new Error();
  }
}

export async function initEvents(signal) {
  const shifts = await safeApiCall('/shifts', { signal }, []);
  return (shifts || []).map(transformShift);
}
