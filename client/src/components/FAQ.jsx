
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
      className="scroll-mt-24 bg-slate-50 py-20 transition-colors duration-300 dark:bg-slate-950 sm:py-24"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">

        {/* Section Heading */}
        <SectionHeading
          eyebrow="FAQ"
          title="Questions? We’ve got answers"
        />

        {/* FAQ Accordion */}
        <div className="mt-12 space-y-3">
          {FAQS.map(([q, a]) => (
            <details
              key={q}
              className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition-all duration-300 open:shadow-lg open:ring-brand-600/30 dark:bg-slate-900 dark:ring-slate-700 dark:open:ring-brand-500/40"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink-900 transition-colors dark:text-white [&::-webkit-details-marker]:hidden">
                {q}

                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition-all duration-300 group-open:rotate-45 group-open:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-400 dark:group-open:bg-brand-900/60">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </summary>

              <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-400">
                {a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
