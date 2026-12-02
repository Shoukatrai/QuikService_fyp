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
      className="scroll-mt-24 bg-slate-50 px-4 py-20 transition-colors duration-300 dark:bg-slate-950 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-ink-900 px-6 py-14 text-white shadow-xl shadow-ink-900/10 transition-colors duration-300 dark:bg-slate-900 dark:shadow-black/30 sm:px-12 lg:px-16 lg:py-20">
        {/* Background Decorations */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-600/40 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-accent-500/20 blur-3xl" />

        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px]" />

        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          {/* Left Content */}
          <div>
            <span className="inline-block rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-bold text-brand-400 ring-1 ring-white/15">
              For service providers
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Turn your skills into steady work
            </h2>

            <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-300">
              Receive job requests, update progress step by step, chat with
              customers and keep track of your earnings — all from one
              dashboard.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/signup?role=provider"
                className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-6 py-3.5 font-bold text-ink-900 shadow-lg shadow-accent-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-400"
              >
                Become a Provider

                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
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
                className="font-semibold text-slate-300 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white"
              >
                Already a provider? Login
              </Link>
            </div>
          </div>

          {/* Right Steps */}
          <ol className="space-y-4">
            {STEPS.map(([t, d], i) => (
              <li
                key={t}
                className="flex items-start gap-4 rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur transition-all duration-300 hover:bg-white/10 hover:ring-brand-500/30"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-500/20 text-lg font-extrabold text-brand-400 ring-1 ring-brand-500/40">
                  {i + 1}
                </span>

                <div>
                  <p className="font-bold text-white">{t}</p>

                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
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