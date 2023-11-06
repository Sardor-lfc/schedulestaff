import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
  Dispatch,
  SetStateAction,
} from 'react'

// Define the type for user information
type UserInfoType = {
  fullName: ReactNode
  // Define the properties you have in your user info
  // For example:
  username: string
  email: string
  // ...
} | null // Use null to indicate that it can be initially empty

// Define the context type with userInfo and setUserInfo
type UserContextType = {
  userInfo: UserInfoType
  setUserInfo: Dispatch<SetStateAction<UserInfoType>>
}

// Provide a default value for the context
const defaultUserContextValue: UserContextType = {
  userInfo: null, // Initialize with null
  setUserInfo: () => {}, // Provide a dummy function
}

export const UserContext = createContext<UserContextType>(
  defaultUserContextValue,
)

type UserContextProviderProps = {
  children: ReactNode
}

export function UserContextProvider({ children }: UserContextProviderProps) {
  const [userInfo, setUserInfo] = useState<UserInfoType>(null) // Initialize with null

  return (
    <UserContext.Provider value={{ userInfo, setUserInfo }}>
      <div>{children}</div>
    </UserContext.Provider>
  )
}

export function useUserContext() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUserContext must be used within a UserProvider')
  }
  return context
}
