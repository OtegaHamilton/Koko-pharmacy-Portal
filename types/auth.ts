/** Staff user profile (pharmacist etc.) as returned on login / GET /profile. */
export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  role: string; // matched module key, e.g. "pharmacy"
  roleLabel: string; // display label, e.g. "Pharmacist"
  facility: string; // e.g. "CALM Global Test Clinic"
  facilityCode: string; // e.g. "CGT"
  email?: string;
  phone?: string;
  // Backend may return additional fields.
  [key: string]: unknown;
}

/* ---- Request / response shapes ---- */

/** PRD login uses the username@facilitycode format. */
export interface LoginPayload {
  identifier: string; // username@facilitycode
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  profile: UserProfile;
}

export interface ForgotPasswordPayload {
  identifier: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface RefreshResponse {
  accessToken: string;
}

/** Normalized error shape produced by the axios response interceptor. */
export interface ApiError {
  status: number;
  message: string;
  fieldErrors?: Record<string, string>;
  isRateLimit?: boolean;
  isNetwork?: boolean;
}
