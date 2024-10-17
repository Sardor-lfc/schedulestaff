import React, { createContext, useContext, useState } from 'react';

interface UserContextProps {
  userInfo: any;
  setUserInfo: (userInfo: any) => void;
}

const UserContext = createContext<UserContextProps>({
  userInfo: null,
  setUserInfo: () => {},
});

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [userInfo, setUserInfo] = useState<any>(null);

  return (
    <UserContext.Provider value={{ userInfo, setUserInfo }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);
