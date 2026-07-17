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
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { register as registerUser } from "./actions";

export default function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);
    const result = await registerUser(values);
    setIsSubmitting(false);

    if (result?.error) {
      setServerError(result.error);
    } else if (result?.success) {
      setSuccessMessage(result.message);
      reset();
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center mb-8">
        <h2 className="mt-6 text-2xl font-semibold text-foreground">
          Create your account
        </h2>
        <p className="mt-2 text-muted-foreground">
          Start managing your projects in minutes
        </p>
      </div>

      <div className="w-full max-w-md rounded-xl border  bg-card p-8">
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field data-invalid={!!errors.fullName}>
              <FieldLabel
                htmlFor="fullName"
                className="text-xs uppercase tracking-wide"
              >
                Full Name
              </FieldLabel>
              <Input
                id="fullName"
                placeholder="Enter your full name"
                {...register("fullName")}
              />
              <FieldError errors={[errors.fullName]} />
            </Field>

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
              <FieldLabel
                htmlFor="password"
                className="text-xs uppercase tracking-wide"
              >
                Password
              </FieldLabel>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register("password")}
              />
              <FieldError errors={[errors.password]} />
            </Field>

            <Field data-invalid={!!errors.confirmPassword}>
              <FieldLabel
                htmlFor="confirmPassword"
                className="text-xs uppercase tracking-wide"
              >
                Confirm Password
              </FieldLabel>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                {...register("confirmPassword")}
              />
              <FieldError errors={[errors.confirmPassword]} />
            </Field>

            {serverError && (
              <p className="text-sm text-destructive">{serverError}</p>
            )}
            {successMessage && (
              <p className="text-sm text-secondary-foreground">
                {successMessage}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Creating account..." : "Create account"}
            </Button>
          </FieldGroup>
        </form>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-secondary-foreground hover:underline"
        >
          Sign in
        </Link>
      </p>
    </main>
  );
}
