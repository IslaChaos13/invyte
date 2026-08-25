import { createContext, useContext } from "react";

const BASE_URL = 'http://localhost:8000/api';

export async function loginRequest(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // sends/receives the httpOnly cookie
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Login failed');
  }

  return data;
}

export async function logoutRequest() {
  const res = await fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include'
  });
  return res.json();
}

export async function meRequest() {
  const res = await fetch(`${BASE_URL}/auth/me`, {
    credentials: 'include'
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Not authenticated');
  }

  return data;
}

const AuthContext = createContext(null);

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const value = {
    // you'll likely want to add state here, e.g.:
    // user, setUser, login, logout, loading, etc.
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};