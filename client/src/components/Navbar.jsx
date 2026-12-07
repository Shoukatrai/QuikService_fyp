import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import {
  Moon,
  Sun,
  LayoutDashboard,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Become a Provider", href: "#provider" },
];

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getDashboardRoute(role) {
  switch (String(role || "").toLowerCase()) {
    case "admin":
      return "/admin/dashboard";
    case "provider":
    case "seller":
      return "/seller/dashboard";
    default:
      return "/customer/dashboard";
  }
}

function getProfileRoute(role) {
  switch (String(role || "").toLowerCase()) {
    case "admin":
      return "/admin/profile";
    case "provider":
    case "seller":
      return "/seller/profile";
    default:
      return "/customer/profile";
  }
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const Icon = ({ children, className = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Logo = () => (
  <a
    href="#home"
    className="flex items-center gap-2.5"
    aria-label="QuikService home"
  >
    <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30">
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
      </svg>

      <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-accent-500 ring-2 ring-white dark:ring-slate-900" />
    </span>

    <span className="text-xl font-extrabold tracking-tight text-ink-900 dark:text-white">
      Quik<span className="text-brand-600">Service</span>
    </span>
  </a>
);

const UserAvatar = ({ user, size = "h-9 w-9 text-xs" }) => {
  const [imgError, setImgError] = useState(false);

  if (user?.avatar && !imgError) {
    return (
      <img
        src={user.avatar}
        alt={user.name || "User avatar"}
        onError={() => setImgError(true)}
        className={`${size} rounded-full object-cover ring-2 ring-brand-500/30`}
      />
    );
  }

  return (
    <span
      className={`${size} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-bold text-white ring-2 ring-brand-500/20`}
    >
      {getInitials(user?.name)}
    </span>
  );
};

const Navbar = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("#home");
  const [user, setUser] = useState(() => getStoredUser());

  const profileMenuRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const isLoggedIn = Boolean(
    user && (user._id || user.id || user.email || Cookies.get("token")),
  );
  const dashboardUrl = getDashboardRoute(user?.role);
  const profileUrl = getProfileRoute(user?.role);

  // Sync auth state on mount, route change, or storage updates
  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("focus", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("focus", syncUser);
    };
  }, []);

  // Scroll effect
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape key, outside click, and responsive menu
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setProfileMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 1280) {
        setOpen(false);
      }
    };

    const onClickOutside = (e) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.addEventListener("mousedown", onClickOutside);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const handleNav = (href) => {
    setActive(href);
    setOpen(false);
  };

  const handleLogout = () => {
    Cookies.remove("token");
    Cookies.remove("user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setProfileMenuOpen(false);
    setOpen(false);
    navigate("/login");
  };

  const ThemeButton = ({ mobile = false }) => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      className={`inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 transition-all hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:bg-slate-700 ${
        mobile ? "h-12 w-full gap-2" : "h-10 w-10"
      }`}
    >
      {isDark ? <Sun size={19} /> : <Moon size={19} />}

      {mobile && (
        <span className="text-sm font-semibold">
          {isDark ? "Light Mode" : "Dark Mode"}
        </span>
      )}
    </button>
  );

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <div
        className={`mx-auto max-w-7xl rounded-2xl border bg-white/90 backdrop-blur-xl transition-all duration-300 dark:bg-slate-900/90 ${
          scrolled || open
            ? "border-slate-200 shadow-xl shadow-ink-900/10 dark:border-slate-700 dark:shadow-black/30"
            : "border-white/70 shadow-lg shadow-ink-900/5 dark:border-slate-800 dark:shadow-black/20"
        }`}
      >
        <nav
          className="flex h-16 items-center justify-between px-4 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:px-5"
          aria-label="Main navigation"
        >
          {/* Logo */}
          <div className="justify-self-start">
            <Logo />
          </div>

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700 xl:flex">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.href;

              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => handleNav(link.href)}
                    className={`block rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-brand-400"
                        : "text-slate-600 hover:text-ink-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 justify-self-end xl:flex">
            <ThemeButton />

            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <Link
                  to={dashboardUrl}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-bold text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700"
                >
                  <LayoutDashboard size={15} />
                  Dashboard
                </Link>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileMenuRef}>
                  <button
                    type="button"
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    aria-expanded={profileMenuOpen}
                    aria-label="Open profile menu"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-2.5 text-left transition hover:border-brand-400 hover:bg-brand-50/50 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-brand-500"
                  >
                    <UserAvatar user={user} size="h-8 w-8 text-xs" />
                    <span className="max-w-[110px] truncate text-xs font-bold text-ink-900 dark:text-white">
                      {user?.name?.split(" ")[0] || "Account"}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`text-slate-500 transition-transform ${
                        profileMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                      <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                        <p className="truncate text-xs font-bold text-ink-900 dark:text-white">
                          {user?.name || "QuikService User"}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold capitalize text-brand-600 dark:text-brand-400">
                          {user?.role || "customer"}
                        </p>
                      </div>

                      <Link
                        to={dashboardUrl}
                        onClick={() => setProfileMenuOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <LayoutDashboard size={15} className="text-brand-600" />
                        Go to Dashboard
                      </Link>

                      <Link
                        to={profileUrl}
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <User size={15} className="text-slate-500" />
                        Profile Settings
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-400"
                >
                  <Icon>
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21a8 8 0 0 1 16 0" />
                  </Icon>
                  Login
                </Link>

                <span
                  className="mx-1 h-6 w-px bg-slate-200 dark:bg-slate-700"
                  aria-hidden="true"
                />

                <Link
                  to="/get-started"
                  className="group inline-flex items-center gap-2 rounded-full bg-accent-500 px-5 py-2.5 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/40 transition-all hover:-translate-y-0.5 hover:bg-accent-400 hover:shadow-xl hover:shadow-accent-500/50"
                >
                  Get Started
                  <Icon className="h-4 w-4 transition-transform group-hover:translate-x-0.5">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </Icon>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-ink-900 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 xl:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <Icon className="h-5 w-5">
              {open ? (
                <path d="M6 6l12 12M18 6 6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </Icon>
          </button>
        </nav>

        {/* Mobile Menu */}
        <div
          id="mobile-menu"
          className={`grid transition-all duration-300 ease-out xl:hidden ${
            open
              ? "visible grid-rows-[1fr] opacity-100"
              : "invisible grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="border-t border-slate-100 px-4 pb-4 pt-3 dark:border-slate-700">
              {/* Mobile Navigation Links */}
              <div className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => handleNav(link.href)}
                    className={`block rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                      active === link.href
                        ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400"
                        : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              {/* Mobile Theme Toggle */}
              <div className="mt-4">
                <ThemeButton mobile />
              </div>

              {/* Mobile Actions */}
              <div className="mt-4 grid grid-cols-1 gap-3">
                {isLoggedIn ? (
                  <>
                    <Link
                      to={profileUrl}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/70"
                    >
                      <UserAvatar user={user} size="h-10 w-10 text-sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-ink-900 dark:text-white">
                          {user?.name || "My Account"}
                        </p>
                        <p className="text-xs font-semibold capitalize text-brand-600 dark:text-brand-400">
                          {user?.role || "customer"} · View Profile
                        </p>
                      </div>
                    </Link>

                    <Link
                      to={dashboardUrl}
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-3 text-center text-base font-bold text-ink-900 shadow-lg shadow-accent-500/40 transition-all hover:bg-accent-400"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="rounded-xl border border-slate-200 px-4 py-3 text-center text-base font-semibold text-slate-800 transition-colors hover:border-brand-600 hover:text-brand-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-brand-400"
                    >
                      Login
                    </Link>

                    <Link
                      to="/get-started"
                      onClick={() => setOpen(false)}
                      className="rounded-xl bg-accent-500 px-4 py-3 text-center text-base font-bold text-ink-900 shadow-lg shadow-accent-500/40 transition-all hover:bg-accent-400"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
