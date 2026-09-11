export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export async function loginRequest(email, password) {
  const response = await fetch(`${BASE_URL}auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
    credentials: 'include',
  });


  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
}

export async function logoutRequest() {
  const response = await fetch(`${BASE_URL}auth/logout`, {
    method: "POST",
    credentials: 'include',
  });
  return response.json();
}

export async function meRequest() {
  const response = await fetch(`${BASE_URL}auth/me`, {
       credentials: 'include',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Not authenticated");
  }
  return data;
}
