import SectionHeading from "./SectionHeading.jsx";

const FAQS = [
  [
    "How do I book a service?",
    "Choose a category, pick a date, time slot and address, and submit. Your booking starts as Pending until a provider accepts it.",
  ],
  [
    "How are providers verified?",
    "Providers submit their category, CNIC number and a verification document. An admin reviews it, and only approved providers can take live jobs.",
  ],
  [
    "Can I talk to my provider?",
    "Yes. Once a provider is assigned, you can chat with them inside the booking.",
  ],
  [
    "How do I know where my job is at?",
    "Each booking moves through Pending, Accepted, On the Way, In Progress and Completed, and you see every change.",
  ],
  [
    "What is Quikit?",
    "Quikit is our AI assistant. Ask it about services, how booking works or published pricing, and it answers from platform information.",
  ],
];

export default function FAQ() {
  return (
    <section
      id="faq"
      className="relative scroll-mt-24 overflow-hidden bg-page py-12 text-ink transition-colors sm:py-16"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute bottom-10 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-brand-500/15 blur-[130px]" />
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading eyebrow="FAQ" title="Questions? We’ve got answers" />

        <div className="mt-12 space-y-3.5">
          {FAQS.map(([q, a]) => (
            <details
              key={q}
              className="group rounded-2xl border border-line bg-surface/90 p-5 shadow-lg shadow-navy-950/5 transition-all duration-300 hover:border-brand-500/40 open:border-brand-500/60 open:bg-surface-alt open:shadow-xl open:shadow-brand-500/10 dark:shadow-navy-950/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-ink transition-colors sm:text-base [&::-webkit-details-marker]:hidden">
                <span>{q}</span>

                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface-alt text-brand-500 transition-all duration-300 group-open:rotate-45 group-open:border-brand-500 group-open:bg-brand-500 group-open:text-white dark:text-brand-300 dark:group-open:text-white">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>

              <p className="mt-3.5 border-t border-line pt-3.5 text-sm leading-relaxed text-muted sm:text-base">
                {a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
