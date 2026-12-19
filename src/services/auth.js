import axios from "axios";

export function getApiUrl() {
  const url = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)?.trim();
  if (!url) throw new Error("Set VITE_API_BASE_URL to connect to the API.");
  return url.replace(/\/+$/, "");
}

export function registerAccount(data) {
  return axios.post(`${getApiUrl()}/auth/register`, data);
}

export function loginAccount(data) {
  return axios.post(`${getApiUrl()}/auth/login`, data);
}

export function getAccount(token) {
  return axios.get(`${getApiUrl()}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updateAccount(data, token) {
  return axios.patch(`${getApiUrl()}/auth/me`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updatePassword(data, token) {
  return axios.patch(`${getApiUrl()}/auth/change-password`, data, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
