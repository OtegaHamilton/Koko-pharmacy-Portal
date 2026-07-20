"use client";

import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "@/lib/api/auth";
import type {
  ApiError,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
} from "@/types/auth";

export function useForgotPassword() {
  return useMutation<ForgotPasswordResponse, ApiError, ForgotPasswordPayload>({
    mutationFn: forgotPassword,
  });
}
