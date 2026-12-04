import Link from "next/link";
import { CoursesArchive } from "@/components/landing/courses-archive";
import { Footer } from "@/components/landing/footer";
import { PageHero } from "@/components/landing/page-hero";
import { PropuestasResources } from "@/components/landing/propuestas-resources";
import { buttonClass } from "@/components/ui/button";
import { isModoCheckoutEnabled } from "@/lib/payments/flags";
import { getCourseCategories } from "@/lib/sanity/fetch";
import { getSiteContent } from "@/lib/sanity/site-content";

export default async function CoursesPage() {
  const [content, categories] = await Promise.all([getSiteContent(), getCourseCategories()]);
  const subtitle = [
    content.settings.coursesSubtitle,
    isModoCheckoutEnabled() ? "Inscribite pagando con MODO." : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="min-h-screen bg-gray-900">
      <main id="contenido" tabIndex={-1}>
        <PageHero title={content.settings.coursesTitle} subtitle={subtitle || null} />
        {content.courses.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <p className="text-gray-400">Todavía no hay propuestas publicadas.</p>
            <Link href="/#contact" className={buttonClass({ variant: "secondary", className: "mt-6" })}>
              Contactanos
            </Link>
          </div>
        ) : (
          <CoursesArchive courses={content.courses} categories={categories} />
        )}
        <PropuestasResources />
      </main>
      <Footer settings={content.settings} />
    </div>
  );
}
