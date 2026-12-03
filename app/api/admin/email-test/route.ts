import { handle } from "@/lib/api";
import { requireAdmin } from "@/lib/auth/admin";
import { sendMail } from "@/lib/email/send";
import { audit } from "@/lib/admin/audit";

/** Sends a short test email to the signed-in admin and reports the result. */
export async function POST() {
  return handle(async () => {
    const admin = await requireAdmin();
    const ok = await sendMail({
      to: admin.email,
      subject: "Mangalyam test email",
      text: "This is a test from Admin → Settings. If you can read it, email is working.",
      html: "<p>This is a test from <b>Admin → Settings</b>. If you can read it, email is working.</p>",
    });
    await audit({ actor: admin.email, action: "email.test", summary: ok ? "Sent a test email" : "Test email failed" });
    return { ok, to: admin.email };
  });
}
