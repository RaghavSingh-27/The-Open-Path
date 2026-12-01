import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredSession,
  setUnauthorizedHandler,
} from '../api/client';
import { loginUser, registerUser } from '../api/auth';
import { fetchCurrentUser } from '../api/users';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [isInitializing, setIsInitializing] = useState(() => Boolean(getStoredToken()));

  const logout = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  const restoreSession = useCallback(async () => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setIsInitializing(false);
      return null;
    }

    setIsInitializing(true);
    try {
      const freshUser = await fetchCurrentUser();
      setToken(existingToken);
      setUser(freshUser);
      setStoredSession(existingToken, freshUser);
      return freshUser;
    } catch {
      clearStoredSession();
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (credentials) => {
    const result = await loginUser(credentials);
    const nextToken = result?.token;
    const nextUser = result?.user;
    if (!nextToken || !nextUser) {
      throw new Error('Invalid login response from server.');
    }
    setStoredSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (details) => {
    const result = await registerUser(details);
    const nextToken = result?.token;
    const nextUser = result?.user;
    if (nextToken && nextUser) {
      setStoredSession(nextToken, nextUser);
      setToken(nextToken);
      setUser(nextUser);
    }
    return result;
  }, []);

  const updateUserState = useCallback(
    (updatedUser) => {
      setUser(updatedUser);
      if (token) {
        setStoredSession(token, updatedUser);
      }
    },
    [token]
  );

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isAdmin: user?.role === 'admin',
    isInitializing,
    login,
    register,
    logout,
    restoreSession,
    updateUserState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
