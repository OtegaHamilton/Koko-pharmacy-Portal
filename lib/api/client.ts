import axios, {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
} from "axios";
import { store } from "@/store";
import { clearAuth, setAccessToken } from "@/store/authSlice";
import type { ApiError, RefreshResponse } from "@/types/auth";

// Empty in dev → same-origin relative calls that next.config.mjs proxies to
// the backend (avoids CORS). Set to the backend host for a direct prod build.
const RAW_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

/** Staff endpoints live under /api on the existing Koko backend. */
export const API_BASE_URL = `${RAW_BASE.replace(/\/$/, "")}/api`;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // send/receive the HttpOnly refresh cookie
  headers: { "Content-Type": "application/json" },
});

/** Attach the in-memory access token to every request. */
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = store.getState().auth.accessToken;
  if (token) {
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Authorization", `Bearer ${token}`);
    config.headers = headers;
  }
  return config;
});

/**
 * Normalize any axios failure into our ApiError shape so the UI never has to
 * dig through axios internals.
 */
export function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axErr = error as AxiosError<Record<string, unknown>>;

    if (!axErr.response) {
      return {
        status: 0,
        message:
          "Could not reach the server. Check your connection and try again.",
        isNetwork: true,
      };
    }

    const { status, data } = axErr.response;
    const message =
      (typeof data?.message === "string" && data.message) ||
      (typeof data?.error === "string" && data.error) ||
      defaultMessageForStatus(status);

    return {
      status,
      message,
      fieldErrors: extractFieldErrors(data),
      isRateLimit: status === 429,
    };
  }

  return { status: 0, message: "Something went wrong. Please try again." };
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return "Please check the information you entered.";
    case 401:
      return "Invalid credentials. Please try again.";
    case 409:
      return "An account with these details already exists.";
    case 429:
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return status >= 500
        ? "The server had a problem. Please try again shortly."
        : "Request failed. Please try again.";
  }
}

/** Accepts either { errors: { field: msg } } or [{ field, message }] shapes. */
function extractFieldErrors(
  data: Record<string, unknown> | undefined,
): Record<string, string> | undefined {
  if (!data) return undefined;
  const raw = (data.errors ?? data.fieldErrors) as unknown;
  if (!raw) return undefined;

  const out: Record<string, string> = {};
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (item && typeof item === "object" && "field" in item) {
        const f = item as { field?: string; message?: string; msg?: string };
        if (f.field) out[f.field] = f.message ?? f.msg ?? "Invalid value";
      }
    }
  } else if (typeof raw === "object") {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      out[k] = typeof v === "string" ? v : String(v);
    }
  }
  return Object.keys(out).length ? out : undefined;
}

/* ---- Silent refresh on 401 (single retry) ---- */

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// A bare instance without the retry interceptor, so refreshing can't recurse.
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = refreshClient
      .post<RefreshResponse>("/auth/refresh")
      .then((res) => res.data.accessToken)
      .catch(() => null)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const isAuthCall = original?.url?.includes("/auth/");

    if (status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        store.dispatch(setAccessToken(newToken));
        const headers = AxiosHeaders.from(original.headers);
        headers.set("Authorization", `Bearer ${newToken}`);
        original.headers = headers;
        return api(original);
      }
      store.dispatch(clearAuth());
    }

    return Promise.reject(normalizeError(error));
  },
);
