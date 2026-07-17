"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { login } from "./actions";

export default function LoginPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    setIsSubmitting(true);
    const result = await login(values);
    setIsSubmitting(false);
    if (result?.error) {
      setServerError(result.error);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center mb-8">
        <h2 className="mt-6 text-2xl font-semibold text-foreground">
          Welcome back
        </h2>
        <p className="mt-2 text-muted-foreground">
          Enter your details to access your workspace
        </p>
      </div>

      <div className="w-full max-w-md rounded-xl border bg-card p-8 ">
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field data-invalid={!!errors.email}>
              <FieldLabel
                htmlFor="email"
                className="text-xs uppercase tracking-wide"
              >
                Email Address
              </FieldLabel>
              <Input
                id="email"
                placeholder="name@company.com"
                {...register("email")}
              />
              <FieldError errors={[errors.email]} />
            </Field>

            <Field data-invalid={!!errors.password}>
              <div className="flex items-center justify-between">
                <FieldLabel
                  htmlFor="password"
                  className="text-xs uppercase tracking-wide"
                >
                  Password
                </FieldLabel>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register("password")}
              />
              <span className="flex items-center justify-between">
                <FieldError errors={[errors.password]} />
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-secondary-foreground hover:underline "
                >
                  Forgot password?
                </Link>
              </span>
            </Field>

            {serverError && (
              <p className="text-sm text-destructive">{serverError}</p>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in to account"}
            </Button>
          </FieldGroup>
        </form>
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-secondary-foreground hover:underline"
        >
          Start free trial
        </Link>
      </p>
    </main>
  );
}
