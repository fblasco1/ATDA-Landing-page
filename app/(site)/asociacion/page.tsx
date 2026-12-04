import Link from "next/link";
import { AffiliationForm } from "@/components/membership/affiliation-form";
import { Footer } from "@/components/landing/footer";
import { PageHero } from "@/components/landing/page-hero";
import { buttonClass } from "@/components/ui/button";
import { getSiteContent } from "@/lib/sanity/site-content";
import { isDatabaseConfigured } from "@/lib/db";

export default async function AffiliationPage() {
  const landing = await getSiteContent();
  const dbReady = isDatabaseConfigured();

  return (
    <div className="min-h-screen bg-gray-900">
      <main id="contenido" tabIndex={-1}>
        <PageHero
          title={landing.settings.membershipTitle}
          subtitle={landing.settings.membershipSubtitle}
          eyebrow="Sumate"
        />
        <div className="px-6 py-12">
          <div className="container mx-auto max-w-3xl">
            {!dbReady ? (
              <div className="rounded-xl border border-amber-700/50 bg-amber-950/40 p-6 text-amber-100">
                <p className="font-semibold">La solicitud online no está disponible por ahora</p>
                <p className="mt-2 text-sm text-amber-200/90">
                  Estamos terminando de configurar el sistema. Mientras tanto, escribinos por la sección de
                  contacto y te respondemos a la brevedad.
                </p>
                <Link href="/#contact" className={buttonClass({ variant: "secondary", size: "sm", className: "mt-5" })}>
                  Ir a contacto
                </Link>
              </div>
            ) : (
              <AffiliationForm />
            )}
          </div>
        </div>
      </main>
      <Footer settings={landing.settings} />
    </div>
  );
}
