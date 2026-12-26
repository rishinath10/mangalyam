import { SiteNav } from "@/components/site/SiteNav";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { SiteBanner } from "@/components/site/SiteBanner";
import { auth } from "@/lib/auth";
import { isPurchasable, priceLabel } from "@/lib/pricing";
import { freeUntilLabel } from "@/lib/launch";
import { Particles } from "@/components/site/Particles";
import { CreateWizard } from "@/components/create/CreateWizard";
import { allManifestsOrCoded } from "@/lib/templates/design-store";
import { DesignsProvider } from "@/components/templates/DesignsProvider";

export function generateMetadata() {
  const free = freeUntilLabel();
  return {
    title: "Create your invitation",
    description: `Build your e-invitation for a wedding, naming ceremony, housewarming or any event, as a flat or 3D pop-up card, and see it working before you sign up. ${
      free ? `Free to publish until ${free}.` : "Pay only when you are ready to send it."
    }`,
    alternates: { canonical: "/create" },
  };
}

/**
 * The create flow is deliberately outside /dashboard: it is reachable without
 * an account, and middleware.ts guards only /dashboard and /admin. Signing in
 * happens on the last step, once there is something worth keeping.
 */
export default async function CreatePage() {
  const session = await auth();
  // Every design, resolved: uploaded artwork merged over the code families,
  // and designs that exist only in the database included. The wizard previews
  // whichever one the visitor is trying and cannot reach a database itself.
  const designs = await allManifestsOrCoded();

  return (
    <div className="tone-dark wz-shell">
      <SiteBanner />
      <WhatsAppButton raised message="Hi Mangalyam, I'm creating an invitation and need some help." />
      <Particles />

      <SiteNav signedIn={Boolean(session?.user)} />
      <div className="nav-space" aria-hidden="true" />

      <div className="wz-body-wrap">
        <DesignsProvider designs={designs}>
          <CreateWizard
            signedIn={Boolean(session?.user)}
            signedInEmail={session?.user?.email ?? null}
            purchasable={isPurchasable()}
            priceLabel={priceLabel()}
            freeUntil={freeUntilLabel()}
          />
        </DesignsProvider>
      </div>
    </div>
  );
}
