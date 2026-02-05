const TOKEN_KEY = 'mes.token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const ROLE_KEY = 'mes.role';
export const setRole = (role: string) => localStorage.setItem(ROLE_KEY, role);
export const getRole = () => localStorage.getItem(ROLE_KEY);
export const clearRole = () => localStorage.removeItem(ROLE_KEY);
