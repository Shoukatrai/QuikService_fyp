import { Link } from "react-router-dom";
import { AuthLogo } from "./auth/AuthParts.jsx";

const COLS = [
  {
    title: "Platform",
    links: [
      { label: "Services", href: "/#services" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Login", to: "/login" },
      { label: "Sign up", to: "/signup" },
      { label: "Get started", to: "/get-started" },
      { label: "Become a provider", to: "/signup?role=provider" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ink-900 text-slate-300 transition-colors duration-300 dark:bg-black dark:text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <AuthLogo light />

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Trusted home services, on demand. Book verified local providers,
              track every milestone and chat in one place.
            </p>
          </div>

          {/* Footer Links */}
          {COLS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                {col.title}
              </h3>

              <ul className="mt-4 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link
                        to={l.to}
                        className="transition-colors duration-200 hover:text-brand-400"
                      >
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className="transition-colors duration-200 hover:text-brand-400"
                      >
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-sm text-slate-400 sm:flex-row sm:text-left">
          <p>© 2026 QuikService. All rights reserved.</p>

          <p>
            Final Year Project · Department of Information Technology, SMIU
          </p>
        </div>
      </div>
    </footer>
  );
}