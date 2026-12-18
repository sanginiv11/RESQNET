const defaultUrl = import.meta.env?.DEV
  ? "http://127.0.0.1:5000"
  : "https://resqnet-mktu.onrender.com";

const baseUrl = (import.meta.env?.VITE_API_URL || defaultUrl).replace(/\/+$/, "");

export function apiFetch(path, options) {
  return fetch(baseUrl + path, options);
}
