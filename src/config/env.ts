const rawBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const API_BASE_URL = (
  rawBaseUrl && rawBaseUrl.trim()
    ? rawBaseUrl
    : 'https://blood-donation-api-o5sp.onrender.com'
).replace(/\/+$/, '');

export const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 75_000);

export const SHOW_DEMO_ACCOUNTS = import.meta.env.DEV;
