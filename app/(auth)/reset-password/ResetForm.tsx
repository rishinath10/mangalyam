"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

export function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <p role="alert" className="notice notice-bad" style={{ marginTop: "1.4rem" }}>
        This link is incomplete. Open the link from your email again, or ask for a new one.
      </p>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setState("saving");
    setError(null);
    const res = await fetch("/api/password/reset", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Something went wrong. Please try again.");
      setState("idle");
      return;
    }
    setState("done");
  }

  if (state === "done") {
    return (
      <div style={{ marginTop: "1.4rem" }}>
        <p role="status" className="notice notice-good">
          Your password is changed.
        </p>
        <p style={{ marginTop: "1.2rem" }}>
          <Link className="btn btn-gold" href="/login">
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="auth-form">
      <Input id="password" label="New password" type="password" autoComplete="new-password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} />
      <Input id="confirm" label="Type it again" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      {error && (
        <p role="alert" className="notice notice-bad">
          {error}
        </p>
      )}
      <Button type="submit" disabled={state === "saving"}>
        {state === "saving" ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
