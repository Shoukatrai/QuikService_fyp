import SectionHeading from "./SectionHeading.jsx";

const Icon = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-7 w-7"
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
      className="scroll-mt-24 bg-slate-50 py-20 transition-colors duration-300 dark:bg-slate-950 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How It Works"
          title="Three simple steps"
          subtitle="From search to a finished job, everything stays in one place."
        />

        <div className="relative mt-14 grid gap-8 md:grid-cols-3">
          {/* Connecting line (desktop) */}
          <div className="absolute left-[17%] right-[17%] top-9 hidden h-0.5 border-t-2 border-dashed border-brand-600/30 dark:border-brand-400/30 md:block" />

          {STEPS.map((s, i) => (
            <div key={s.title} className="relative text-center">
              <div className="relative mx-auto grid h-[72px] w-[72px] place-items-center rounded-3xl bg-white text-brand-600 shadow-xl shadow-brand-600/15 ring-1 ring-slate-200 transition-colors duration-300 dark:bg-slate-900 dark:text-brand-400 dark:ring-slate-700">
                <Icon>{s.icon}</Icon>

                <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-accent-500 text-sm font-extrabold text-ink-900 ring-4 ring-slate-50 dark:ring-slate-950">
                  {i + 1}
                </span>
              </div>

              <h3 className="mt-6 text-xl font-bold text-ink-900 transition-colors dark:text-white">
                {s.title}
              </h3>

              <p className="mx-auto mt-2 max-w-xs text-slate-600 transition-colors dark:text-slate-400">
                {s.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Milestones strip */}
        <div className="mx-auto mt-16 max-w-4xl rounded-3xl bg-white p-6 shadow-xl shadow-ink-900/5 ring-1 ring-slate-200 transition-colors duration-300 dark:bg-slate-900 dark:shadow-black/20 dark:ring-slate-800 sm:p-8">
          <p className="text-center text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Every booking follows these milestones
          </p>

          <ol className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {MILESTONES.map((m, i) => (
              <li key={m} className="flex items-center gap-2 sm:gap-3">
                <span
                  className={`rounded-full px-4 py-2 text-sm font-bold transition-colors duration-300 ${
                    i === MILESTONES.length - 1
                      ? "bg-brand-600 text-white"
                      : "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                  }`}
                >
                  {m}
                </span>

                {i < MILESTONES.length - 1 && (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-slate-300 dark:text-slate-600"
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
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}