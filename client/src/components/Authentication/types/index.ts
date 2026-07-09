// what we send to the server when registering
export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  bio?: string;
  password: string;
  role?: string;
}

// user info we get back from login / auth check
export interface UserInfo {
  _id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  authProvider: string;
  [key: string]: any;
}
