"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Fingerprint, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { FormField } from "@/components/ui/FormField";
import { Alert } from "@/components/ui/Alert";
import { useLogin } from "@/hooks/useLogin";
import { useAppSelector } from "@/store/hooks";
import { loginSchema, type LoginFormValues } from "@/lib/validation/authSchemas";

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const status = useAppSelector((s) => s.auth.status);
  const [bioMsg, setBioMsg] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  // Redirect once authenticated (covers both fresh login and existing session).
  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  const onSubmit = (values: LoginFormValues) => login.mutate(values);

  return (
    <div>
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-ink">Sign in to continue</h2>
        <p className="mt-1 text-sm text-ink-soft">
          KOKO Pharmacy — for pharmacy staff.
        </p>
      </header>

      {login.isError && (
        <div className="mb-5">
          <Alert tone="error">{login.error.message}</Alert>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <FormField
          label="Username"
          htmlFor="identifier"
          error={errors.identifier?.message}
          hint="Enter your username followed by @ and your facility code (e.g. pharm@CGT)"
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

        <FormField
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            hasError={!!errors.password}
            {...register("password")}
          />
        </FormField>

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-brand hover:text-brand-hover"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth isLoading={login.isPending}>
          Sign In
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-ink-faint">
        <span className="h-px flex-1 bg-surface-border" />
        or
        <span className="h-px flex-1 bg-surface-border" />
      </div>

      <Button
        type="button"
        variant="secondary"
        fullWidth
        onClick={() => setBioMsg(true)}
      >
        <Fingerprint className="h-4 w-4" /> Sign in with biometrics
      </Button>
      {bioMsg && (
        <p className="mt-2 text-center text-xs text-ink-faint">
          Biometric sign-in (WebAuthn) will use this device&apos;s fingerprint/face — demo only.
        </p>
      )}

      <p className="mt-8 text-center text-xs text-ink-faint">
        Accounts are provisioned by your facility administrator.
      </p>
    </div>
  );
}
