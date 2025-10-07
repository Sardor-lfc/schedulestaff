import { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface UserInfo {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  avatar?: string;
}

const UserContext = createContext<{
  userInfo: UserInfo | null;
  setUserInfo: React.Dispatch<React.SetStateAction<UserInfo | null>>;
} | null>(null);

export function UserContextProvider({ children }: { children: React.ReactNode }) {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(() => {
    // Try to load user info from localStorage on initial render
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
  const [lastCheck, setLastCheck] = useState(0);

  const checkAuth = useCallback(async (skipIfUserExists = false) => {
    const now = Date.now();
    if (now - lastCheck < 30000) { // Reduced from 500000 to 30000 (30 seconds)
      setIsLoading(false);
      return;
    }

    // Skip check if user already exists and skipIfUserExists is true
    if (skipIfUserExists && userInfo) {
      setIsLoading(false);
      return;
    }

    setLastCheck(now);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${process.env.REACT_APP_SERVER_URL}/auth/check`, {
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
      // Don't clear userInfo on error, keep localStorage data
    } finally {
      setIsLoading(false);
    }
  }, [lastCheck, userInfo]);

  useEffect(() => {
    checkAuth(true); // Skip initial check if user already exists

    // Check auth every 5 minutes instead of continuously
    const refreshInterval = setInterval(() => checkAuth(false), 5 * 60 * 1000);

    return () => {
      clearInterval(refreshInterval);
    };
  }, [checkAuth]);

  // Wrapper to sync with localStorage whenever userInfo changes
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
