import { Link } from "react-router-dom";
import { AuthLogo, Icon } from "./AuthParts.jsx";

const FEATURES = [
  ["CNIC-verified providers", "Every provider is checked by our admin team."],
  ["Track every milestone", "From “On the Way” to “Completed”, live."],
  ["Chat inside the booking", "Coordinate details without sharing numbers."],
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Left: brand panel (desktop only) */}
      <aside className="relative hidden overflow-hidden bg-ink-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:24px_24px]" />

        <Link to="/" className="relative w-fit" aria-label="QuikService home">
          <AuthLogo light />
        </Link>

        <div className="relative">
          <h2 className="max-w-md text-4xl font-extrabold leading-tight">
            Trusted help for your home, in a few taps.
          </h2>
          <ul className="mt-10 space-y-6">
            {FEATURES.map(([t, d]) => (
              <li key={t} className="flex gap-4">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-500 ring-1 ring-brand-500/40">
                  <Icon className="h-4 w-4">
                    <path d="m5 12 5 5 9-10" />
                  </Icon>
                </span>
                <div>
                  <p className="font-bold">{t}</p>
                  <p className="text-sm text-slate-300">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-slate-400">© 2026 QuikService · SMIU Final Year Project</p>
      </aside>

      {/* Right: form */}
      <main className="flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:invisible" aria-label="QuikService home">
            <AuthLogo />
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-700">
            <Icon className="h-4 w-4">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </Icon>
            Back to home
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">{title}</h1>
          <p className="mt-2 text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-slate-600">{footer}</p>
        </div>
      </main>
    </div>
  );
}