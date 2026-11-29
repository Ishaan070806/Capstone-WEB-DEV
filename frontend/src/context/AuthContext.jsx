import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('livescore_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('livescore_access'));
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('livescore_refresh'));
  const [loading, setLoading] = useState(false);

  const saveSession = (data) => {
    setUser(data.user);
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    localStorage.setItem('livescore_user', JSON.stringify(data.user));
    localStorage.setItem('livescore_access', data.accessToken);
    localStorage.setItem('livescore_refresh', data.refreshToken);
  };

  const clearSession = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem('livescore_user');
    localStorage.removeItem('livescore_access');
    localStorage.removeItem('livescore_refresh');
  }, []);

  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) return null;
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        clearSession();
        return null;
      }
      const data = await res.json();
      setAccessToken(data.accessToken);
      setRefreshToken(data.refreshToken);
      localStorage.setItem('livescore_access', data.accessToken);
      localStorage.setItem('livescore_refresh', data.refreshToken);
      return data.accessToken;
    } catch {
      clearSession();
      return null;
    }
  }, [refreshToken, clearSession]);

  // Fetch wrapper that attaches Bearer token and retries once on 401 via refresh token
  const authFetch = useCallback(
    async (endpoint, options = {}) => {
      const makeRequest = (token) =>
        fetch(`${API_URL}${endpoint}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
          },
        });

      let res = await makeRequest(accessToken);
      if (res.status === 401 && refreshToken) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          res = await makeRequest(newToken);
        }
      }
      return res;
    },
    [accessToken, refreshToken, refreshAccessToken]
  );

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      saveSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      saveSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (accessToken) {
        await authFetch('/auth/logout', { method: 'POST' });
      }
    } finally {
      clearSession();
    }
  };

  useEffect(() => {
    if (!accessToken || user) return;
    authFetch('/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          localStorage.setItem('livescore_user', JSON.stringify(data.user));
        }
      })
      .catch(() => {});
  }, [accessToken, user, authFetch]);

  return (
    <AuthContext.Provider
      value={{ user, accessToken, loading, login, register, logout, authFetch }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
