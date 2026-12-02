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
          className={`inline-block rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors duration-300 ${
            light
              ? "bg-white/10 text-brand-400 ring-1 ring-white/15"
              : "bg-brand-50 text-brand-700 ring-1 ring-brand-600/20 dark:bg-brand-900/30 dark:text-brand-400 dark:ring-brand-500/30"
          }`}
        >
          {eyebrow}
        </span>
      )}

      <h2
        className={`mt-4 text-3xl font-extrabold tracking-tight transition-colors duration-300 sm:text-4xl ${
          light ? "text-white" : "text-ink-900 dark:text-white"
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`mt-3 text-lg transition-colors duration-300 ${
            light ? "text-slate-300" : "text-slate-600 dark:text-slate-400"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}