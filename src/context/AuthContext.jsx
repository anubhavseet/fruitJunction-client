import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useMutation, useQuery, useApolloClient } from '@apollo/client/react';
import {
  ME_QUERY,
  LOGIN_MUTATION,
  REGISTER_MUTATION,
  LOGOUT_MUTATION,
  REFRESH_TOKEN_MUTATION,
} from '../lib/graphql/queries';

const AuthContext = createContext(null);
const USER_CACHE_KEY = 'fj_user_snapshot';

function readCachedUser() {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedUser(user) {
  try {
    if (user) {
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_CACHE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readCachedUser());
  const [loading, setLoading] = useState(true);
  const client = useApolloClient();
  const lastRefreshRef = useRef(0);

  const { data, loading: queryLoading, error, refetch: refetchMe } = useQuery(ME_QUERY, {
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
  });

  useEffect(() => {
    if (!queryLoading) {
      if (data?.me) {
        setUser(data.me);
        writeCachedUser(data.me);
      } else if (navigator.onLine) {
        // Only clear user when online and server confirmed unauthenticated
        setUser(null);
        writeCachedUser(null);
      }
      setLoading(false);
    }
  }, [data, queryLoading, error]);

  const [loginMutation] = useMutation(LOGIN_MUTATION);
  const [registerMutation] = useMutation(REGISTER_MUTATION);
  const [logoutMutation] = useMutation(LOGOUT_MUTATION);
  const [refreshTokenMutation] = useMutation(REFRESH_TOKEN_MUTATION);

  const login = useCallback(
    async (email, password) => {
      const { data } = await loginMutation({
        variables: { input: { email, password } },
      });
      if (data?.login?.user) {
        setUser(data.login.user);
        writeCachedUser(data.login.user);
        setLoading(false);
        await client.resetStore();
      }
      return data?.login;
    },
    [loginMutation, client],
  );

  const register = useCallback(
    async (input) => {
      const { data } = await registerMutation({
        variables: { input },
      });
      if (data?.register?.user) {
        setUser(data.register.user);
        writeCachedUser(data.register.user);
        setLoading(false);
        await client.resetStore();
      }
      return data?.register;
    },
    [registerMutation, client],
  );

  const logout = useCallback(async () => {
    try {
      await logoutMutation();
    } catch {
      // Ignore logout network errors
    }
    setUser(null);
    writeCachedUser(null);
    setLoading(false);
    await client.clearStore();
  }, [logoutMutation, client]);

  const refreshToken = useCallback(async () => {
    if (!navigator.onLine) return;
    const now = Date.now();
    if (now - lastRefreshRef.current < 60_000) return;
    lastRefreshRef.current = now;
    try {
      const { data } = await refreshTokenMutation();
      if (data?.refreshToken?.user) {
        setUser(data.refreshToken.user);
        writeCachedUser(data.refreshToken.user);
      }
    } catch {
      // Keep snapshot if offline/transient failure; next ME_QUERY handles hard 401
    }
  }, [refreshTokenMutation]);

  // Silently refresh token when returning to an installed PWA from background or regaining network
  useEffect(() => {
    if (!user) return;
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        refreshToken();
      }
    };
    const onOnline = () => {
      refreshToken();
      refetchMe?.().catch(() => {});
    };
    document.addEventListener('visibilitychange', onFocusOrVisible);
    window.addEventListener('online', onOnline);
    return () => {
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.removeEventListener('online', onOnline);
    };
  }, [user, refreshToken, refetchMe]);

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'ADMIN';

  const value = {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    login,
    register,
    logout,
    refreshToken,
    refetchMe,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
