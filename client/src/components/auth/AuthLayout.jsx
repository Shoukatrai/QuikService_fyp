import { Link } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import { AuthLogo, Icon } from "./AuthParts.jsx";
import { useTheme } from "../../context/ThemeContext"; // Apne path ke mutabiq adjust karein

const FEATURES = [
  ["CNIC-verified providers", "Every provider is checked by our admin team."],
  ["Track every milestone", "From “On the Way” to “Completed”, live."],
  ["Chat inside the booking", "Coordinate details without sharing numbers."],
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="grid min-h-screen bg-page text-ink transition-colors lg:h-screen lg:min-h-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Left branding panel */}
      <aside className="relative hidden overflow-hidden border-r border-line bg-surface p-7 text-ink transition-colors lg:flex lg:flex-col lg:justify-between xl:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/25 blur-[120px]" />

        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-brand-300/15 blur-[120px]" />

        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(var(--color-brand-300)_1px,transparent_1px)] [background-size:24px_24px]" />

        <Link to="/" className="relative w-fit" aria-label="QuikService home">
          <AuthLogo />
        </Link>

        <div className="relative">
          <h2 className="max-w-md text-3xl font-extrabold leading-tight text-ink xl:text-4xl">
            Trusted help for your home, in a few taps.
          </h2>

          <ul className="mt-7 space-y-4">
            {FEATURES.map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500/15 text-brand-500 ring-1 ring-brand-500/35">
                  <Icon className="h-4 w-4">
                    <path d="m5 12 5 5 9-10" />
                  </Icon>
                </span>

                <div>
                  <p className="text-sm font-bold text-ink">{t}</p>
                  <p className="text-xs text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-muted">
          © 2026 QuikService · SMIU Final Year Project
        </p>
      </aside>

      {/* Right form panel */}
      <main className="flex min-h-screen flex-col bg-page px-4 py-3 transition-colors sm:px-6 lg:h-screen lg:min-h-0 lg:overflow-y-auto lg:px-8 lg:py-4">
        {/* Top navigation */}
        <div className="flex shrink-0 items-center justify-between">
          <Link to="/" className="lg:invisible" aria-label="QuikService home">
            <AuthLogo />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-brand-500"
            >
              <Icon className="h-4 w-4">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </Icon>
              Back to home
            </Link>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
              title={`Switch to ${isDark ? "light" : "dark"} mode`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-alt text-ink transition-all hover:border-brand-500 hover:text-brand-500 cursor-pointer"
            >
              {isDark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>

        {/* Form content */}
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-4">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            {title}
          </h1>

          <p className="mt-1 text-xs text-muted">{subtitle}</p>

          <div className="mt-4">{children}</div>

          <p className="mt-4 text-center text-xs text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
