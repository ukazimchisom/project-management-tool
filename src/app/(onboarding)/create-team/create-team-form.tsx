"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldDescription,
  FieldGroup,
} from "@/components/ui/field";
import { createTeamSchema, type CreateTeamInput } from "@/lib/validations/team";
import { createTeam } from "./actions";

export default function CreateTeamPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTeamInput>({
    resolver: zodResolver(createTeamSchema),
    defaultValues: { name: "" },
  });

  async function onSubmit(values: CreateTeamInput) {
    setServerError(null);
    setIsSubmitting(true);
    const result = await createTeam(values);
    setIsSubmitting(false);
    if (result?.error) {
      setServerError(result.error);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center mb-8">
        <h2 className="mt-6 text-2xl font-semibold text-foreground">
          Create your workspace
        </h2>
        <p className="mt-2 text-muted-foreground">
          This is where your team&apos;s projects will live.
        </p>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8">
        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel
                htmlFor="name"
                className="text-xs uppercase tracking-wide"
              >
                Workspace Name
              </FieldLabel>
              <Input
                id="name"
                placeholder="Enter your workspace name"
                {...register("name")}
              />
              <FieldDescription>
                You can invite teammates and rename this later.
              </FieldDescription>
              <FieldError errors={[errors.name]} />
            </Field>

            {serverError && (
              <p className="text-sm text-destructive">{serverError}</p>
            )}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Creating workspace..." : "Create workspace"}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </main>
  );
}
