
import { Link } from "react-router-dom";
import { AuthLogo, Icon } from "./AuthParts.jsx";

const FEATURES = [
  ["CNIC-verified providers", "Every provider is checked by our admin team."],
  ["Track every milestone", "From “On the Way” to “Completed”, live."],
  ["Chat inside the booking", "Coordinate details without sharing numbers."],
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:h-screen lg:min-h-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">

      {/* Left branding panel */}
      <aside className="relative hidden overflow-hidden bg-ink-900 p-7 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">

        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-600/40 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-accent-500/20 blur-3xl" />

        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px]" />

        <Link to="/" className="relative w-fit" aria-label="QuikService home">
          <AuthLogo light />
        </Link>

        <div className="relative">
          <h2 className="max-w-md text-3xl font-extrabold leading-tight xl:text-4xl">
            Trusted help for your home, in a few taps.
          </h2>

          <ul className="mt-7 space-y-4">
            {FEATURES.map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-500 ring-1 ring-brand-500/40">
                  <Icon className="h-4 w-4">
                    <path d="m5 12 5 5 9-10" />
                  </Icon>
                </span>

                <div>
                  <p className="text-sm font-bold">{t}</p>
                  <p className="text-xs text-slate-300">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">
          © 2026 QuikService · SMIU Final Year Project
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex min-h-screen flex-col px-4 py-3 sm:px-6 lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:py-3">

        {/* Top navigation */}
        <div className="flex shrink-0 items-center justify-between">
          <Link to="/" className="lg:invisible" aria-label="QuikService home">
            <AuthLogo />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-700"
          >
            <Icon className="h-4 w-4">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </Icon>
            Back to home
          </Link>
        </div>

        {/* Form content */}
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-3">

          <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">
            {title}
          </h1>

          <p className="mt-1 text-xs text-slate-600">
            {subtitle}
          </p>

          <div className="mt-3">
            {children}
          </div>

          <p className="mt-3 text-center text-xs text-slate-600">
            {footer}
          </p>

        </div>
      </main>
    </div>
  );
}
