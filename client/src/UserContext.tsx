import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
  Dispatch,
  SetStateAction,
} from 'react';

// Define the type for user information
export type UserInfoType = {
  fullName: string; // Updated to string for clarity
  username: string;
  email: string;
} | null; // Use null to indicate that it can be initially empty

// Define the context type with userInfo and setUserInfo
export type UserContextType = {
  userInfo: UserInfoType;
  setUserInfo: Dispatch<SetStateAction<UserInfoType>>;
};

// Provide a default value for the context
const defaultUserContextValue: UserContextType = {
  userInfo: null, // Initialize with null
  setUserInfo: () => {}, // Provide a dummy function
};

// Create the UserContext
export const UserContext = createContext<UserContextType>(defaultUserContextValue);

// Define the provider props
type UserContextProviderProps = {
  children: ReactNode;
};

// Create the UserContext provider component
export function UserContextProvider({ children }: UserContextProviderProps) {
  const [userInfo, setUserInfo] = useState<UserInfoType>(null); // Initialize with null

  return (
    <UserContext.Provider value={{ userInfo, setUserInfo }}>
      {children}
    </UserContext.Provider>
  );
}

// Custom hook to use the UserContext
export function useUserContext() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserContext must be used within a UserContextProvider');
  }
  return context;
}
