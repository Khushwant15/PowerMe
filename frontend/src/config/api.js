const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";

export const API_BASE_URL = configuredApiBaseUrl.replace(/\/+$/, "");

const API_ORIGIN = /^https?:\/\//i.test(API_BASE_URL)
  ? new URL(API_BASE_URL).origin
  : "";

export function apiAssetUrl(path) {
  if (!path) return "";
  if (/^(?:https?:|blob:|data:)/i.test(path)) return path;
  return `${API_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}
