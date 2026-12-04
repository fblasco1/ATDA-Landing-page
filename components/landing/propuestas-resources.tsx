import { buttonClass } from "@/components/ui/button";

type PropuestaResource = {
  title: string;
  href: string;
  description?: string;
};

/** Herramientas y directorios externos. Sumar ítems acá; si crecen mucho, migrar a CMS/hub. */
const RESOURCES: PropuestaResource[] = [
  {
    title: "Proveedores y servicios de ingeniería civil",
    href: "/proveedoresyservicios",
    description: "Directorio de proveedores y servicios vinculados a la ingeniería civil.",
  },
];

export function PropuestasResources() {
  if (RESOURCES.length === 0) return null;

  return (
    <section
      id="recursos"
      className="scroll-mt-24 border-b border-gray-800 px-6 py-10"
      aria-labelledby="propuestas-recursos-titulo"
    >
      <div className="container mx-auto max-w-5xl">
        <h2 id="propuestas-recursos-titulo" className="text-xl font-bold text-white md:text-2xl">
          Recursos
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-gray-400 md:text-base">
          Herramientas y directorios útiles para la comunidad ATDA.
        </p>
        <ul className="mt-6 flex flex-col gap-4">
          {RESOURCES.map((resource) => (
            <li key={resource.href} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <div className="min-w-0">
                <p className="font-semibold text-white">{resource.title}</p>
                {resource.description ? (
                  <p className="mt-1 text-sm text-gray-400">{resource.description}</p>
                ) : null}
              </div>
              <a
                href={resource.href}
                className={buttonClass({ size: "sm", className: "w-fit shrink-0" })}
              >
                Abrir directorio
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
