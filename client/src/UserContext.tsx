import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { API_URL } from './utils/api';

interface UserInfo {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  avatar?: string;
  role?: string;
}

const UserContext = createContext<{
  userInfo: UserInfo | null;
  setUserInfo: React.Dispatch<React.SetStateAction<UserInfo | null>>;
} | null>(null);

export function UserContextProvider({ children }: { children: React.ReactNode }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(() => {
    try {
      const stored = localStorage.getItem('userInfo');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading user from localStorage:', error);
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(true);

  // refs instead of state so we dont recreate checkAuth on every change
  const lastCheckRef = useRef(0);
  const userInfoRef = useRef(userInfo);
  userInfoRef.current = userInfo;

  const checkAuth = useCallback(async (skipIfUserExists = false) => {
    const now = Date.now();
    if (now - lastCheckRef.current < 30000) {
      setIsLoading(false);
      return;
    }

    if (skipIfUserExists && userInfoRef.current) {
      setIsLoading(false);
      return;
    }

    lastCheckRef.current = now;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${API_URL}/auth/check`, {
        credentials: 'include',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        }
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data.isAuthenticated) {
          setUserInfo(data.user);
          localStorage.setItem('userInfo', JSON.stringify(data.user));
        } else {
          setUserInfo(null);
          localStorage.removeItem('userInfo');
        }
      } else {
        setUserInfo(null);
        localStorage.removeItem('userInfo');
      }
    } catch (error: unknown) {
      console.error('Error checking auth:', error);
      // dont clear userInfo on network error, keep what we had
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth(true);

    // re-check auth every 5 minutes to keep session fresh
    const refreshInterval = setInterval(() => checkAuth(false), 5 * 60 * 1000);

    return () => {
      clearInterval(refreshInterval);
    };
  }, [checkAuth]);

  // keep localStorage in sync with state
  const setUserInfoWithStorage = useCallback((value: React.SetStateAction<UserInfo | null>) => {
    setUserInfo((prev) => {
      const newValue = typeof value === 'function' ? value(prev) : value;

      if (newValue) {
        localStorage.setItem('userInfo', JSON.stringify(newValue));
      } else {
        localStorage.removeItem('userInfo');
      }

      return newValue;
    });
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <UserContext.Provider value={{ userInfo, setUserInfo: setUserInfoWithStorage }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUserContext = () => useContext(UserContext);
