import SectionHeading from "./SectionHeading.jsx";

const Icon = ({ children }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5 sm:h-6 sm:w-6"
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

const FEATURES = [
  {
    title: "Verified providers",
    desc: "Providers submit their CNIC and documents, and an admin approves them before they can take jobs.",
    icon: (
      <>
        <path d="M12 3 4 6v6c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V6l-8-3Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    title: "Live job tracking",
    desc: "See each status change as it happens, from Pending to Completed.",
    icon: (
      <>
        <circle cx="6" cy="6" r="2.5" />
        <circle cx="18" cy="18" r="2.5" />
        <path
          d="M8.5 6H14a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 8"
          transform="translate(0 -3)"
        />
      </>
    ),
  },
  {
    title: "In-app chat",
    desc: "Talk to your provider inside the booking, so details never get lost in scattered messages.",
    icon: <path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.5A8 8 0 1 1 21 12Z" />,
  },
  {
    title: "AI-assisted reviews",
    desc: "Reviews are checked for abuse and suspicious claims, then a human admin makes the final call.",
    icon: (
      <>
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
        <path d="m6 6 2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
      </>
    ),
  },
  {
    title: "Dashboards for every role",
    desc: "Customers, providers and admins each get a workspace built for what they do.",
    icon: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="5" rx="1.5" />
        <rect x="13" y="10" width="8" height="11" rx="1.5" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" />
      </>
    ),
  },
  {
    title: "Private by design",
    desc: "Verification documents are kept private and never shown on public profiles.",
    icon: (
      <>
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
];

export default function Features() {
  return (
    <section
      id="why"
      className="relative isolate scroll-mt-24 overflow-hidden bg-page py-12 text-ink transition-colors sm:py-16 lg:py-20"
    >
      {/* Ambient Glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-6 top-12 h-64 w-64 rounded-full bg-brand-500/15 blur-[110px] sm:left-12 sm:top-16 sm:h-80 sm:w-80 sm:blur-[130px]" />
        <div className="absolute bottom-8 right-6 h-56 w-56 rounded-full bg-brand-300/10 blur-[110px] sm:h-72 sm:w-72" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why QuikService"
          title="Built for trust, from booking to review"
          subtitle="Everything you need to hire help — or find work — with confidence."
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-line bg-surface/90 p-5 shadow-xl shadow-navy-950/5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-500/60 hover:bg-surface-alt hover:shadow-2xl hover:shadow-brand-500/15 dark:shadow-navy-950/40 sm:rounded-3xl sm:p-6"
            >
              <div className="flex items-center gap-3.5 sm:block">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/30 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 sm:rounded-2xl">
                  <Icon>{f.icon}</Icon>
                </span>

                <h3 className="text-base font-bold text-ink sm:mt-5 sm:text-lg">
                  {f.title}
                </h3>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-muted sm:mt-1.5 sm:text-base">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
