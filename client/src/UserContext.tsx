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

  const checkAuth = useCallback(async () => {
    // Prevent checking more often than every 5 seconds
    const now = Date.now();
    if (now - lastCheck < 5000) {
      return;
    }
    setLastCheck(now);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('http://localhost:4000/profile', {
        credentials: 'include',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        setUserInfo(data);
      } else {
        setUserInfo(null);
      }
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Request timed out');
      } else {
        console.error('Error checking auth:', error);
      }
      // Don't clear userInfo on network errors
      // Only clear on actual auth failures
    } finally {
      setIsLoading(false);
    }
  }, [lastCheck]);

  useEffect(() => {
    checkAuth();
    
    // Check auth every 5 minutes instead of continuously
    const refreshInterval = setInterval(checkAuth, 5 * 60 * 1000);
    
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
