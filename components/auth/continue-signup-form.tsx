"use client";

import { useAuth, useSignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SIGNUP_PATH } from "@/lib/auth-routes";

import { AuthCard, AuthGlobalError } from "./auth-card";
import { AUTH_FORM_CSS } from "./auth-form-styles";
import { finalizeToDashboard } from "./clerk-helpers";
import { useAuthAvatar } from "./use-auth-avatar";

const NAME_FIELDS = [
  { clerkField: "first_name", param: "firstName", label: "First name", autoComplete: "given-name" },
  { clerkField: "last_name", param: "lastName", label: "Last name", autoComplete: "family-name" },
] as const;

type NameParam = (typeof NAME_FIELDS)[number]["param"];

/** Last step for a social sign-up that Clerk is holding open, usually for consent to the terms. */
export function ContinueSignupForm() {
  const { isLoaded } = useAuth();
  const { signUp, fetchStatus } = useSignUp();
  const router = useRouter();
  const avatar = useAuthAvatar();
  const [names, setNames] = useState<Partial<Record<NameParam, string>>>({});
  const [error, setError] = useState<string | null>(null);
  // Clerk clears the sign-up once it is finalized; keep the form up while we navigate away.
  const [finishing, setFinishing] = useState(false);

  const busy = finishing || fetchStatus === "fetching";
  const neededNames = NAME_FIELDS.filter(({ clerkField }) => signUp.missingFields.includes(clerkField));

  function fail(message?: string) {
    setFinishing(false);
    setError(message ?? "We couldn't finish creating your account. Try again.");
    avatar.setError(true);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setFinishing(true);

    if (signUp.status !== "complete") {
      const enteredNames = Object.fromEntries(neededNames.map(({ param }) => [param, names[param]?.trim() ?? ""]));
      const updated = await signUp.update({ legalAccepted: true, ...enteredNames });
      if (updated.error) return fail(updated.error.message);
    }

    if (signUp.status !== "complete") {
      const missing = signUp.missingFields.map((field) => field.replace(/_/g, " ")).join(", ");
      return fail(missing ? `Your account still needs: ${missing}.` : undefined);
    }

    const finalizeError = await finalizeToDashboard((params) => signUp.finalize(params), router);
    if (finalizeError) return fail(finalizeError.message);
    avatar.setSuccess(true);
  }

  if (!isLoaded) {
    return <div className="auth-form-shell" style={{ minHeight: 360 }} role="status" aria-label="Loading" />;
  }

  if (!signUp.id && !finishing) {
    return (
      <AuthCard
        target={avatar.target}
        title="Nothing to finish"
        subtitle="This sign-up has expired or was already completed."
        footer={<>Already have an account? <Link href="/login">Sign in</Link></>}
      >
        <style>{AUTH_FORM_CSS}</style>
        <Button asChild className="h-[42px] w-full rounded-md bg-primary text-primary-foreground hover:bg-[var(--brand-hover)]">
          <Link href={SIGNUP_PATH}>Start again</Link>
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard target={avatar.target} title="One last step" subtitle="Agree to the terms to create your account.">
      <style>{AUTH_FORM_CSS}</style>
      <form className="auth-form-stack" onSubmit={onSubmit}>
        {neededNames.map(({ param, label, autoComplete }) => (
          <div className="auth-field" key={param}>
            <label htmlFor={`continue-${param}`}>{label}</label>
            <Input
              id={`continue-${param}`}
              autoComplete={autoComplete}
              value={names[param] ?? ""}
              required
              className="h-[42px] rounded-md border-input bg-background text-foreground"
              onChange={(event) => {
                const { value } = event.target;
                setNames((current) => ({ ...current, [param]: value }));
              }}
            />
          </div>
        ))}
        <p className="auth-form-caption" style={{ marginTop: 0 }}>
          By continuing, you confirm you&apos;re 18 or older and agree to our <Link href="/terms">Terms of Service</Link> and
          acknowledge our <Link href="/privacy">Privacy Policy</Link>.
        </p>
        <AuthGlobalError message={error} />
        <Button
          type="submit"
          disabled={busy}
          className="h-[42px] w-full rounded-md bg-primary text-primary-foreground hover:bg-[var(--brand-hover)]"
        >
          {busy ? "Creating account…" : "Agree and continue"}
        </Button>
      </form>
    </AuthCard>
  );
}
