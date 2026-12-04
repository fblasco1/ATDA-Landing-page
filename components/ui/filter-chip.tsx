export function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        active
          ? "border-blue-500 bg-blue-600 text-white"
          : "border-gray-600 bg-transparent text-gray-300 hover:border-blue-400 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}
