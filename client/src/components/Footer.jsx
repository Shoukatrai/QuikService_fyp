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
    <footer className="relative z-0 overflow-hidden border-t border-line bg-surface-alt text-muted transition-colors">
      {/* Subtle Ambient Purple Glow */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-64 w-96 -translate-x-1/2 rounded-full bg-brand-500/10 blur-[130px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <AuthLogo />

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Trusted home services, on demand. Book verified local providers,
              track every milestone and chat in one place.
            </p>
          </div>

          {/* Footer Links */}
          {COLS.map((col) => (
            <div key={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-widest text-ink sm:text-sm">
                {col.title}
              </h3>

              <ul className="mt-4 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link
                        to={l.to}
                        className="text-muted transition-colors duration-200 hover:text-brand-500 dark:hover:text-brand-300"
                      >
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className="text-muted transition-colors duration-200 hover:text-brand-500 dark:hover:text-brand-300"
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
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-center text-sm text-muted sm:flex-row sm:text-left">
          <p>© 2026 QuikService. All rights reserved.</p>

          <p className="text-muted">
            Final Year Project · Department of Information Technology, SMIU
          </p>
        </div>
      </div>
    </footer>
  );
}
