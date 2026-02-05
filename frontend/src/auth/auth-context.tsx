import React, { createContext, useCallback, useMemo, useState } from 'react';
import { clearRole, clearToken, getRole, getToken, setRole, setToken } from './token';

export type UserRole = 'Admin' | 'Operator' | null;

interface AuthState {
  token: string | null;
  role: UserRole;
  login: (token: string, role?: UserRole) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthState | undefined>(undefined);

const parseRoleFromToken = (token: string): UserRole => {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    const roleClaim = decoded?.role || decoded?.Role || decoded?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    if (roleClaim === 'Admin' || roleClaim === 'Operator') {
      return roleClaim;
    }
  } catch {
    return null;
  }
  return null;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tokenState, setTokenState] = useState<string | null>(getToken());
  const [roleState, setRoleState] = useState<UserRole>((getRole() as UserRole) ?? null);

  const login = useCallback((token: string, role?: UserRole) => {
    setToken(token);
    setTokenState(token);
    const resolvedRole = role ?? parseRoleFromToken(token);
    if (resolvedRole) {
      setRole(resolvedRole);
      setRoleState(resolvedRole);
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    clearRole();
    setTokenState(null);
    setRoleState(null);
  }, []);

  const value = useMemo(
    () => ({
      token: tokenState,
      role: roleState,
      login,
      logout
    }),
    [tokenState, roleState, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
