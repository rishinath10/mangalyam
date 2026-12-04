import { auth } from "@/lib/auth";
import { SiteNav } from "@/components/site/SiteNav";
import { Particles } from "@/components/site/Particles";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const signedIn = Boolean((await auth())?.user);
  return (
    <div className="tone-dark auth-shell">
      <Particles />
      <SiteNav signedIn={signedIn} />
      <div className="auth-card-wrap">
        <div className="t t--lit">{children}</div>
      </div>
    </div>
  );
}
