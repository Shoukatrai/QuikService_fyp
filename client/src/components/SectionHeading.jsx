export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors duration-300 sm:text-sm ${
            light
              ? "border border-white/20 bg-white/10 text-white backdrop-blur-sm"
              : "border border-brand-500/35 bg-surface text-brand-500 shadow-sm dark:text-brand-300"
          }`}
        >
          {eyebrow}
        </span>
      )}

      <h2
        className={`mt-4 text-3xl font-extrabold tracking-tight transition-colors duration-300 sm:text-4xl ${
          light ? "text-white" : "text-ink"
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`mt-3 text-base leading-relaxed transition-colors duration-300 sm:text-lg ${
            light ? "text-white/85" : "text-muted"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
