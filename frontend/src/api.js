// Thin client for the ClubLink backend (FastAPI). Set VITE_API_URL to point at another server.
export const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

const TOKEN_KEY = "campus-token";
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export function setToken(token) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  else sessionStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function errorMessage(body, status) {
  const detail = body?.detail;
  if (typeof detail === "string") return detail;
  if (detail?.message) return detail.message;
  if (Array.isArray(detail))
    return detail
      .map((d) => {
        const field = d.loc?.[d.loc.length - 1];
        const msg = String(d.msg || "").replace(/^Value error, /, "");
        return field && field !== "body" ? `${field}: ${msg}` : msg;
      })
      .join(" ");
  return `Request failed (${status}).`;
}

export async function api(path, { method = "GET", body, raw = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  // A File/Blob (e.g. a profile photo) is sent as the raw body; anything else as JSON.
  const isBlob = typeof Blob !== "undefined" && body instanceof Blob;
  if (body !== undefined)
    headers["Content-Type"] = isBlob ? body.type || "application/octet-stream" : "application/json";
  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : isBlob ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      `Cannot reach the ClubLink server at ${API_URL}. Make sure the backend (backend/run.py) is running.`,
      0,
    );
  }
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(errorMessage(data, response.status), response.status);
  }
  if (raw) return response;
  if (response.status === 204) return null;
  return response.json();
}
