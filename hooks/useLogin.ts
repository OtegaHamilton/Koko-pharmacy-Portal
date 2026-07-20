"use client";

import { useMutation } from "@tanstack/react-query";
import { loginUser } from "@/lib/api/auth";
import { useAppDispatch } from "@/store/hooks";
import { setCredentials } from "@/store/authSlice";
import type { ApiError, LoginPayload, LoginResponse } from "@/types/auth";

export function useLogin() {
  const dispatch = useAppDispatch();
  return useMutation<LoginResponse, ApiError, LoginPayload>({
    mutationFn: loginUser,
    onSuccess: (data) => {
      dispatch(
        setCredentials({ accessToken: data.accessToken, user: data.profile }),
      );
    },
  });
}
