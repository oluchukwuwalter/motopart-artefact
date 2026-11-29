'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/auth/api-client';

interface AuthContextType {
  user: any | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (
    credentials: any,
    redirectTo?: string,
  ) => Promise<void>;

  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();

  // ==========================================
  // CHECK AUTHENTICATION
  // ==========================================

  const checkAuth = async () => {
    try {
      const res = await apiClient.get('/auth/me');

      setUser(res.data);
    } catch (error: any) {
      const status = error.response?.status;

      // A 401 simply means the visitor is not authenticated.
      // Do not treat it as an application error.
      if (status !== 401) {
        console.error(
          'CheckAuth Unexpected Error:',
          status,
          error.response?.data || error.message,
        );
      }

      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // LOGIN
  // ==========================================

  const login = async (
    credentials: any,
    redirectTo: string = '/',
  ) => {
    // 1. Authenticate with the backend.
    await apiClient.post(
      '/auth/signin',
      credentials,
    );

    // 2. Fetch the authenticated user and update
    //    the global authentication state.
    await checkAuth();

    // 3. Redirect to the requested destination.
    //
    //    Normal login:
    //      login(credentials)
    //      → /
    //
    //    Special Order:
    //      login(credentials, '/special-order')
    //      → /special-order
    //
    // Only allow internal application paths.
    const safeRedirect =
      redirectTo &&
      redirectTo.startsWith('/') &&
      !redirectTo.startsWith('//')
        ? redirectTo
        : '/';

    router.push(safeRedirect);
  };

  // ==========================================
  // INITIAL AUTH CHECK
  // ==========================================

  useEffect(() => {
    checkAuth();
  }, []);

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = async () => {
  try {
    setIsLoading(true);
    await apiClient.post('/auth/logout');
  } catch (error) {
    console.error('Logout request failed:', error);
  } finally {
    setUser(null);
    setIsLoading(false);
    router.replace('/');
    router.refresh();
  }
};

  // ==========================================
  // PROVIDER
  // ==========================================

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        checkAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ==========================================
// AUTH HOOK
// ==========================================

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider',
    );
  }

  return context;
};