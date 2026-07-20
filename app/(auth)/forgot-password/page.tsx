"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormField } from "@/components/ui/FormField";
import { Alert } from "@/components/ui/Alert";
import { useForgotPassword } from "@/hooks/useForgotPassword";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/lib/validation/authSchemas";

// Shown on success regardless of whether the account exists (avoids leaking
// which emails/phones are registered).
const GENERIC_SUCCESS =
  "If that account exists, your facility administrator has been notified to help reset your password.";

export default function ForgotPasswordPage() {
  const forgot = useForgotPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => forgot.mutate(values);

  return (
    <div>
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-ink">Reset your password</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Enter your username and your facility administrator will help you
          reset your password.
        </p>
      </header>

      {forgot.isSuccess ? (
        <Alert tone="success" title="Check your inbox">
          {GENERIC_SUCCESS}
        </Alert>
      ) : (
        <>
          {/* A rate-limit (429) is the one error worth surfacing here; other
              failures still show the same generic guidance to avoid enumeration. */}
          {forgot.isError && forgot.error.isRateLimit && (
            <div className="mb-5">
              <Alert tone="error">{forgot.error.message}</Alert>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <FormField
              label="Username"
              htmlFor="identifier"
              error={errors.identifier?.message}
            >
              <Input
                id="identifier"
                autoComplete="username"
                placeholder="pharm@CGT"
                leadingIcon={<User className="h-4 w-4" />}
                hasError={!!errors.identifier}
                {...register("identifier")}
              />
            </FormField>

            <Button type="submit" fullWidth isLoading={forgot.isPending}>
              Send reset instructions
            </Button>
          </form>
        </>
      )}

      <Link
        href="/login"
        className="mt-8 flex items-center justify-center gap-1.5 text-sm font-medium text-brand hover:text-brand-hover"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to sign in
      </Link>
    </div>
  );
}
