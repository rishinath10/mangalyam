"use client";

import { trackEvent } from "@/lib/analytics/events";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/auth/next";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

type FieldErrors = Partial<Record<"name" | "email" | "password", string[]>>;

export function SignupForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("callbackUrl"));
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});

    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setFieldErrors(body.issues ?? {});
      setError(body.error ?? "Something went wrong. Please try again.");
      setPending(false);
      return;
    }

    trackEvent("sign_up", { method: "email", from: "signup_page" });

    // Sign the new account straight in — asking them to log in immediately
    // after signing up is friction with no purpose.
    await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="auth-form">
      <Input
        id="name"
        label="Your name"
        autoComplete="name"
        required
        value={form.name}
        onChange={set("name")}
        error={fieldErrors.name?.[0]}
      />
      <Input
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={form.email}
        onChange={set("email")}
        error={fieldErrors.email?.[0]}
      />
      <Input
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        value={form.password}
        onChange={set("password")}
        hint="At least 10 characters. A few words work well."
        error={fieldErrors.password?.[0]}
      />

      {error && Object.keys(fieldErrors).length === 0 && (
        <p role="alert" className="notice notice-bad">
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
