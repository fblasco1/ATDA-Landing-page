import Link from "next/link";
import { ActivityArchive } from "@/components/landing/activity-archive";
import { Footer } from "@/components/landing/footer";
import { PageHero } from "@/components/landing/page-hero";
import { buttonClass } from "@/components/ui/button";
import { getProjectCategories, getPublishedProjects } from "@/lib/sanity/fetch";
import { getSiteContent } from "@/lib/sanity/site-content";

function NewspaperIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V19a1 1 0 0 1-1 1H5.5A1.5 1.5 0 0 1 4 18.5v-13Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path d="M8 8h6M8 11h6M8 14h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M18 8h2.5A1.5 1.5 0 0 1 22 9.5v8A1.5 1.5 0 0 1 20.5 19H18" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export default async function ActivityIndexPage() {
  const [projects, categories, landing] = await Promise.all([
    getPublishedProjects(),
    getProjectCategories(),
    getSiteContent(),
  ]);

  return (
    <div className="min-h-screen bg-gray-900">
      <main id="contenido" tabIndex={-1}>
        <PageHero
          title={landing.settings.newsTitle}
          subtitle={landing.settings.newsSubtitle}
          icon={<NewspaperIcon className="h-8 w-8 text-white" />}
        />
        <div className="px-6 py-12">
          <div className="container mx-auto max-w-6xl">
            {projects.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-gray-400">Todavía no hay publicaciones.</p>
                <Link href="/#contact" className={buttonClass({ variant: "secondary", className: "mt-6" })}>
                  Contactanos
                </Link>
              </div>
            ) : (
              <ActivityArchive projects={projects} categories={categories} />
            )}
          </div>
        </div>
      </main>
      <Footer settings={landing.settings} />
    </div>
  );
}
