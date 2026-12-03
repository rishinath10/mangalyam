import Link from "next/link";
import { ForgotForm } from "./ForgotForm";

export const metadata = { title: "Forgot password", robots: { index: false, follow: true } };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1>Forgot your password?</h1>
      <p className="muted" style={{ fontSize: "var(--t-sm)", marginTop: ".4rem" }}>
        Enter the email you signed up with and we will send you a link to choose a new one.
      </p>
      <ForgotForm />
      <p className="auth-alt">
        Remembered it? <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}
