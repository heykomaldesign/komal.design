/**
 * Photo placeholder. Swap for <Image src="/images/..." fill className="object-cover" />
 * (keep the same wrapper classes) once the real photo is ready.
 */
export default function Placeholder({
  className = "",
  label = "Photo",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      aria-hidden
      className={`flex items-center justify-center bg-ghost t-small text-black/35 ${className}`}
    >
      {label}
    </div>
  );
}
