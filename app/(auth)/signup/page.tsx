import { Suspense } from "react";
import Link from "next/link";
import { SignupForm } from "./SignupForm";

export const metadata = {
  title: "Create an account",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <>
      <h1>Create your account</h1>
      <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: ".4rem" }}>
        One account holds every occasion you celebrate.
      </p>

      {/* useSearchParams needs a boundary or the whole route goes dynamic */}
      <Suspense fallback={<div style={{ height: "24rem" }} />}>
        <SignupForm />
      </Suspense>

      <p className="auth-alt">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}
