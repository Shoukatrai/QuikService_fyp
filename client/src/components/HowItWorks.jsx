import SectionHeading from "./SectionHeading.jsx";

const Icon = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-6 w-6 sm:h-7 sm:w-7"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const STEPS = [
  {
    title: "Search & Select",
    desc: "Browse categories or search for the service you need and open its details.",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
  },
  {
    title: "Book & Schedule",
    desc: "Pick a date, time slot and your address. Your booking is created instantly.",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </>
    ),
  },
  {
    title: "Milestone Tracking",
    desc: "Follow the job from accepted to completed, and chat with your provider on the way.",
    icon: (
      <>
        <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  },
];

const MILESTONES = [
  "Pending",
  "Accepted",
  "On the Way",
  "In Progress",
  "Completed",
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative isolate scroll-mt-24 overflow-hidden bg-page py-12 text-ink transition-colors sm:py-16 lg:py-20"
    >
      {/* Ambient Glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-6 top-10 h-64 w-64 rounded-full bg-brand-500/15 blur-[110px] sm:right-10 sm:top-12 sm:h-80 sm:w-80 sm:blur-[130px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How It Works"
          title="Three simple steps"
          subtitle="From search to a finished job, everything stays in one place."
        />

        <div className="relative mt-10 grid grid-cols-1 gap-5 sm:mt-14 sm:gap-6 md:grid-cols-3 lg:gap-8">
          {/* Connecting line (desktop) */}
          <div className="pointer-events-none absolute left-[17%] right-[17%] top-[3.75rem] hidden h-0.5 border-t-2 border-dashed border-brand-500/35 md:block" />

          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="group relative rounded-2xl border border-line bg-surface/85 p-5 text-center shadow-xl shadow-navy-950/10 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/55 hover:bg-surface-alt dark:shadow-navy-950/40 sm:rounded-3xl sm:p-6"
            >
              <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-line bg-surface-alt text-brand-500 shadow-lg shadow-brand-500/15 transition-all duration-300 group-hover:scale-105 group-hover:border-brand-500 dark:text-brand-300 dark:group-hover:text-white sm:h-[72px] sm:w-[72px] sm:rounded-3xl">
                <Icon>{s.icon}</Icon>

                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-gradient-to-r from-brand-500 to-brand-400 text-[11px] font-extrabold text-white ring-4 ring-surface shadow-md shadow-brand-500/40 sm:h-7 sm:w-7 sm:text-xs">
                  {i + 1}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold text-ink sm:mt-6 sm:text-xl">
                {s.title}
              </h3>

              <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-muted sm:mt-2 sm:text-base">
                {s.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Milestones strip */}
        <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-line bg-surface/95 p-5 shadow-2xl shadow-navy-950/15 dark:shadow-navy-950/50 sm:mt-16 sm:rounded-3xl sm:p-8">
          <p className="text-center text-[11px] font-bold uppercase tracking-widest text-muted sm:text-sm">
            Every booking follows these milestones
          </p>

          <ol className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:mt-6 sm:gap-3">
            {MILESTONES.map((m, i) => {
              const isLast = i === MILESTONES.length - 1;

              return (
                <li key={m} className="flex items-center gap-1.5 sm:gap-3">
                  <span
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-all sm:px-4 sm:py-2 sm:text-sm ${
                      isLast
                        ? "bg-gradient-to-r from-brand-500 to-brand-400 text-white shadow-lg shadow-brand-500/35"
                        : "border border-line bg-surface-alt text-ink hover:border-brand-500/60"
                    }`}
                  >
                    {m}
                  </span>

                  {!isLast && (
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5 shrink-0 text-muted sm:h-4 sm:w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
