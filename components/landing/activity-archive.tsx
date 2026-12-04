"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/lib/sanity/types";
import { FilterChip } from "@/components/ui/filter-chip";
import { buttonClass } from "@/components/ui/button";
import { ActivityCard } from "./activity-card";

export function ActivityArchive({
  projects,
  categories,
}: {
  projects: Project[];
  categories: string[];
}) {
  const [active, setActive] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!active) return projects;
    return projects.filter((project) => project.category === active);
  }, [active, projects]);

  return (
    <div>
      {categories.length > 0 ? (
        <div className="mb-10 flex flex-wrap justify-center gap-2">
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
      ) : null}

      {filtered.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-gray-400">No hay publicaciones en esta categoría.</p>
          <button
            type="button"
            onClick={() => setActive(null)}
            className={buttonClass({ variant: "secondary", size: "sm", className: "mt-6" })}
          >
            Ver todas
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <ActivityCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
