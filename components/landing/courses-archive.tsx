"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Course } from "@/lib/sanity/types";
import { FilterChip } from "@/components/ui/filter-chip";
import { buttonClass } from "@/components/ui/button";
import { Courses } from "./courses";

export function CoursesArchive({
  courses,
  categories,
}: {
  courses: Course[];
  categories: string[];
}) {
  const [active, setActive] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!active) return courses;
    return courses.filter((course) => course.category === active);
  }, [active, courses]);

  return (
    <div>
      {categories.length > 0 ? (
        <div className="mb-10 flex flex-wrap justify-center gap-2 px-6 pt-10">
          <FilterChip label="Todas" active={active === null} onClick={() => setActive(null)} />
          {categories.map((category) => (
            <FilterChip
              key={category}
              label={category}
              active={active === category}
              onClick={() => setActive(category)}
            />
          ))}
        </div>
      ) : (
        <div className="pt-6" />
      )}

      {filtered.length === 0 ? (
        <div className="px-6 py-20 text-center">
          <p className="text-gray-400">No hay propuestas en esta categoría.</p>
          <button
            type="button"
            onClick={() => setActive(null)}
            className={buttonClass({ variant: "secondary", size: "sm", className: "mt-6" })}
          >
            Ver todas
          </button>
        </div>
      ) : (
        <Courses courses={filtered} band="base" showHeading={false} />
      )}

      {active ? null : (
        <div className="px-6 pb-4 text-center">
          <Link href="#recursos" className="text-sm font-medium text-teal-300 hover:text-teal-200">
            Ir a recursos
          </Link>
        </div>
      )}
    </div>
  );
}
