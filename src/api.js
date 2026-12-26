// Keep API requests on the same origin so Vercel can route /api to the backend.
const API_BASE_URL = "/api";

export function apiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
