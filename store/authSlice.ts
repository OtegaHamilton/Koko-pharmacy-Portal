import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { UserProfile } from "@/types/auth";

export type AuthStatus =
  | "idle" // app just booted, not yet checked
  | "authenticating" // refresh/login in flight
  | "authenticated"
  | "unauthenticated";

interface AuthState {
  /** JWT access token — kept in memory only (never localStorage). */
  accessToken: string | null;
  user: UserProfile | null;
  status: AuthStatus;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  status: "idle",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ accessToken: string; user?: UserProfile | null }>,
    ) {
      state.accessToken = action.payload.accessToken;
      if (action.payload.user !== undefined) {
        state.user = action.payload.user;
      }
      state.status = "authenticated";
    },
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
      state.status = "authenticated";
    },
    setStatus(state, action: PayloadAction<AuthStatus>) {
      state.status = action.payload;
    },
    clearAuth(state) {
      state.accessToken = null;
      state.user = null;
      state.status = "unauthenticated";
    },
  },
});

export const { setCredentials, setAccessToken, setStatus, clearAuth } =
  authSlice.actions;
export default authSlice.reducer;
