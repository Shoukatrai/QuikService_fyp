import { Link } from "react-router-dom";

const STEPS = [
  ["Create your account", "Sign up as a service provider."],
  ["Submit verification", "Add your category, CNIC and a document."],
  ["Get approved, start earning", "Accept jobs once an admin approves you."],
];

export default function ProviderCTA() {
  return (
    <section
      id="provider"
      className="scroll-mt-24 bg-page px-4 py-12 text-ink transition-colors sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface via-surface to-surface-alt px-5 py-10 text-ink shadow-2xl shadow-navy-950/15 dark:shadow-navy-950/60 sm:rounded-[2rem] sm:px-10 sm:py-14 lg:px-16 lg:py-20">
        {/* Background Decorations */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/20 blur-[100px] sm:-right-24 sm:-top-24 sm:h-96 sm:w-96 sm:blur-[120px]" />

        <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-brand-300/15 blur-[100px] sm:-bottom-32 sm:-left-24 sm:h-96 sm:w-96 sm:blur-[120px]" />

        <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(var(--color-brand-300)_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="relative grid items-center gap-8 sm:gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center rounded-full border border-brand-500/40 bg-surface-alt/90 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-300 sm:px-4 sm:py-1.5 sm:text-sm">
              For service providers
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:mt-5 sm:text-4xl lg:text-5xl">
              Turn your skills into steady work
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:mt-4 sm:text-lg lg:mx-0">
              Receive job requests, update progress step by step, chat with
              customers and keep track of your earnings — all from one
              dashboard.
            </p>

            <div className="mt-6 flex flex-col items-center gap-3.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4 lg:justify-start">
              <Link
                to="/signup?role=provider"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-400 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/35 transition-all duration-200 hover:-translate-y-0.5 hover:from-brand-600 hover:to-brand-500 sm:w-auto sm:py-3.5 sm:text-base"
              >
                Become a Provider
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>

              <Link
                to="/login"
                className="text-sm font-semibold text-ink underline decoration-brand-500/50 underline-offset-4 transition-colors hover:text-brand-500 dark:hover:text-brand-300 sm:text-base"
              >
                Already a provider? Login
              </Link>
            </div>
          </div>

          {/* Right Steps */}
          <ol className="space-y-3 sm:space-y-4">
            {STEPS.map(([t, d], i) => (
              <li
                key={t}
                className="group flex items-start gap-3.5 rounded-2xl border border-line bg-surface-alt/85 p-4 backdrop-blur transition-all duration-300 hover:border-brand-500/60 hover:bg-surface sm:gap-4 sm:p-5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-extrabold text-white shadow-md shadow-brand-500/30 ring-2 ring-brand-300/25 sm:h-10 sm:w-10 sm:text-base">
                  {i + 1}
                </span>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink sm:text-base">{t}</p>

                  <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                    {d}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}