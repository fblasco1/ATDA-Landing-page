export function CategoryBadge({
  label,
  tone = "soft",
}: {
  label: string;
  /** soft = sobre fondos oscuros; solid = overlay sobre imagen */
  tone?: "soft" | "solid" | "muted";
}) {
  const tones = {
    soft: "bg-teal-500/20 text-teal-300",
    solid: "bg-teal-500 text-gray-950 shadow",
    muted: "bg-gray-500/30 text-gray-300",
  } as const;

  return (
    <span
      className={`inline-block w-fit rounded-full px-3 py-1 text-xs font-semibold ${
        tone === "solid" ? "font-bold uppercase tracking-wide" : ""
      } ${tones[tone]}`}
    >
      {label}
    </span>
  );
}
