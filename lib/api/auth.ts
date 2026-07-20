import { api } from "./client";
import {
  USE_MOCK_AUTH,
  mockForgotPassword,
  mockGetProfile,
  mockLogin,
  mockRefresh,
} from "./mock";
import type {
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  LoginPayload,
  LoginResponse,
  UserProfile,
} from "@/types/auth";

/** POST /api/auth/login — staff login with username@facilitycode. */
export async function loginUser(payload: LoginPayload): Promise<LoginResponse> {
  if (USE_MOCK_AUTH) return mockLogin(payload);
  const { data } = await api.post<LoginResponse>("/auth/login", {
    username: payload.identifier,
    password: payload.password,
  });
  return data;
}

/** POST /api/auth/forgot-password. */
export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<ForgotPasswordResponse> {
  if (USE_MOCK_AUTH) return mockForgotPassword(payload);
  const { data } = await api.post<ForgotPasswordResponse>("/auth/forgot-password", {
    username: payload.identifier,
  });
  return data;
}

/* ---- Session plumbing ---- */

export async function refreshToken(): Promise<string> {
  if (USE_MOCK_AUTH) return mockRefresh();
  const { data } = await api.post<{ accessToken: string }>("/auth/refresh");
  return data.accessToken;
}

export async function getProfile(): Promise<UserProfile> {
  if (USE_MOCK_AUTH) return mockGetProfile();
  const { data } = await api.get<UserProfile>("/profile");
  return data;
}
