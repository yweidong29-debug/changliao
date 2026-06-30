import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getStoredAuth, persistAuth, clearToken } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { token: savedToken, user: cachedUser } = await getStoredAuth();

      if (savedToken && cachedUser && mounted) {
        setUser(cachedUser);
        connectSocket(savedToken);
        setLoading(false);

        api.getMe()
          .then(async (freshUser) => {
            if (!mounted) return;
            setUser(freshUser);
            await persistAuth(savedToken, freshUser);
          })
          .catch(async (e) => {
            if (e.status === 401 && mounted) {
              disconnectSocket();
              await clearToken();
              setUser(null);
            }
          });
        return;
      }

      if (savedToken && mounted) {
        try {
          const freshUser = await api.getMe();
          setUser(freshUser);
          await persistAuth(savedToken, freshUser);
          connectSocket(savedToken);
        } catch (e) {
          if (e.status === 401) {
            await clearToken();
          }
        }
      }

      if (mounted) setLoading(false);
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (phone, password) => {
    const data = await api.login({ phone, password });
    await persistAuth(data.token, data.user);
    setUser(data.user);
    connectSocket(data.token);
    return data;
  }, []);

  const register = useCallback(async (phone, password, nickname, captchaId, captchaText) => {
    const data = await api.register({ phone, password, nickname, captchaId, captchaText });
    await persistAuth(data.token, data.user);
    setUser(data.user);
    connectSocket(data.token);
    return data;
  }, []);

  const logout = useCallback(async () => {
    disconnectSocket();
    await clearToken();
    setUser(null);
  }, []);

  const updateUser = useCallback(async (data) => {
    const u = await api.updateProfile(data);
    const { token } = await getStoredAuth();
    if (token) await persistAuth(token, u);
    setUser(u);
    return u;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
