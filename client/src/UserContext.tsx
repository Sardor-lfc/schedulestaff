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
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastCheck, setLastCheck] = useState(0);

  const checkAuth = useCallback(async (skipIfUserExists = false) => {
    const now = Date.now();
    if (now - lastCheck < 30000) { // Reduced from 500000 to 30000 (30 seconds)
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
        } else {
          setUserInfo(null);
        }
      } else {
        setUserInfo(null);
      }
    } catch (error: unknown) {
      console.error('Error checking auth:', error);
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

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <UserContext.Provider value={{ userInfo, setUserInfo }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUserContext = () => useContext(UserContext);
