import { USE_MOCK } from "@/lib/config";
import type {
  ApiError,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  LoginPayload,
  LoginResponse,
  UserProfile,
} from "@/types/auth";

/** Flip NEXT_PUBLIC_USE_MOCK to false to hit the real backend. */
export const USE_MOCK_AUTH = USE_MOCK;

/** Simulate network latency so loading states are visible. */
function delay<T>(value: T, ms = 700): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function fail(error: ApiError, ms = 700): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(error), ms));
}

// Build a pharmacist profile from the username@facilitycode login (PRD §3.2).
function profileFromIdentifier(identifier: string): UserProfile {
  const [, code] = identifier.split("@");
  return {
    userId: "USR-PH-001",
    firstName: "Tunde",
    lastName: "Bello",
    role: "pharmacy",
    roleLabel: "Pharmacist",
    facility: "CALM Global Test Clinic",
    facilityCode: (code || "CGT").toUpperCase(),
    email: "tunde.bello@calmglobal.com",
    phone: "08030001122",
  };
}

export function mockLogin(payload: LoginPayload): Promise<LoginResponse> {
  // Demo error path: password "wrong" is rejected; anything else succeeds.
  if (payload.password === "wrong") {
    return fail({ status: 401, message: "Invalid credentials. Please try again." });
  }
  return delay({
    accessToken: "mock.access.token",
    refreshToken: "mock.refresh.token",
    profile: profileFromIdentifier(payload.identifier),
  });
}

export function mockForgotPassword(
  _payload: ForgotPasswordPayload,
): Promise<ForgotPasswordResponse> {
  return delay({ message: "Reset instructions sent to your administrator (demo)." });
}

/** No persisted session in mock mode — the in-memory token is lost on reload. */
export function mockRefresh(): Promise<string> {
  return fail({ status: 401, message: "No active session." }, 150);
}

export function mockGetProfile(): Promise<UserProfile> {
  return delay(profileFromIdentifier("pharm@CGT"), 150);
}
