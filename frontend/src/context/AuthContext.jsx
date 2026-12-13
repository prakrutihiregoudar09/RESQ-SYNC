import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './useAuth';
import {
  apiRequest,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

/**
 * AuthProvider connects the React app to /api/auth/* endpoints,
 * verifies existing JWT tokens on load, and keeps user/role state synchronized.
 */
export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    isLoading: Boolean(getStoredToken()),
    role: null,
    user: null,
    organisation: null,
    sessionNotice: '',
  });

  const clearSession = useCallback((notice = '') => {
    setStoredToken(null);
    disconnectSocket();
    setAuthState({
      isAuthenticated: false,
      isLoading: false,
      role: null,
      user: null,
      organisation: null,
      sessionNotice: notice,
    });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      clearSession(message || 'Your session expired. Please sign in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const loadProfile = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAuthState((prev) => ({ ...prev, isLoading: false }));
      return;
    }

    try {
      const data = await apiRequest('/auth/profile');
      connectSocket(data.user);
      setAuthState({
        isAuthenticated: true,
        isLoading: false,
        role: data.user.role,
        user: data.user,
        organisation: data.organisation || null,
        sessionNotice: '',
      });
    } catch (error) {
      clearSession(error.message || 'Session invalid. Please sign in again.');
    }
  }, [clearSession]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  function applyAuthResponse(data) {
    setStoredToken(data.token);
    connectSocket(data.user);
    setAuthState({
      isAuthenticated: true,
      isLoading: false,
      role: data.user.role,
      user: data.user,
      organisation: data.organisation || null,
      sessionNotice: '',
    });
    return data;
  }

  async function loginCitizen(credentials) {
    const data = await apiRequest('/auth/citizen/login', {
      method: 'POST',
      body: credentials,
      requiresAuth: false,
    });
    return applyAuthResponse(data);
  }

  async function registerCitizen(formData) {
    const data = await apiRequest('/auth/citizen/register', {
      method: 'POST',
      body: formData,
      requiresAuth: false,
    });
    return applyAuthResponse(data);
  }

  async function loginOrganisation(credentials) {
    const data = await apiRequest('/auth/organisation/login', {
      method: 'POST',
      body: credentials,
      requiresAuth: false,
    });
    return applyAuthResponse(data);
  }

  async function registerOrganisation(formData) {
    const data = await apiRequest('/auth/organisation/register', {
      method: 'POST',
      body: formData,
      requiresAuth: false,
    });
    return applyAuthResponse(data);
  }

  async function updateProfile(updates) {
    const data = await apiRequest('/auth/profile', {
      method: 'PUT',
      body: updates,
    });
    setAuthState((prev) => ({
      ...prev,
      user: data.user,
    }));
    return data;
  }

  async function logout() {
    try {
      if (getStoredToken()) {
        await apiRequest('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Ignore network/expired token errors when logging out locally
    } finally {
      clearSession('');
    }
  }

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        loginCitizen,
        registerCitizen,
        loginOrganisation,
        registerOrganisation,
        updateProfile,
        refreshProfile: loadProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
