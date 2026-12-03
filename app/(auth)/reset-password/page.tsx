import { Suspense } from "react";
import Link from "next/link";
import { ResetForm } from "./ResetForm";

export const metadata = { title: "Choose a new password", robots: { index: false, follow: false } };

export default function ResetPasswordPage() {
  return (
    <>
      <h1>Choose a new password</h1>
      <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: ".4rem" }}>
        Use at least 10 characters. A short phrase is easier to remember than symbols.
      </p>
      <Suspense fallback={<div style={{ height: "12rem" }} />}>
        <ResetForm />
      </Suspense>
      <p className="auth-alt">
        <Link href="/forgot-password">Ask for a new link</Link>
      </p>
    </>
  );
}
