import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Cookies from "js-cookie";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  ShieldCheck,
  Settings,
  HelpCircle,
  LogOut,
  UserCheck,
  Sun,
  Moon,
} from "lucide-react";
import { handleSignOut } from "../../utils/auth";
import { useTheme } from "../../context/ThemeContext"; // Apne path ke mutabiq adjust karein

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const AdminHeader = ({ onMenuClick, searchValue = "", onSearchChange }) => {
  const { isDark, toggleTheme } = useTheme();
  const [adminUser, setAdminUser] = useState(() => getStoredUser());
  const [localSearch, setLocalSearch] = useState(searchValue);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const menuRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);

  useEffect(() => {
    const syncUser = () => {
      setAdminUser(getStoredUser());
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("focus", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("focus", syncUser);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSearchInput = (e) => {
    const val = e.target.value;
    setLocalSearch(val);
    if (typeof onSearchChange === "function") {
      onSearchChange(val);
    }
  };

  const displayName = adminUser?.name || "Administrator";
  const displaySubtext = adminUser?.email || "Super Admin";
  const avatarSrc = adminUser?.avatar || "";

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/80 backdrop-blur-xl transition-colors">
      <div className="flex h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-3">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-alt text-ink transition hover:border-brand-500 hover:text-brand-500 lg:hidden cursor-pointer"
          >
            <Menu size={21} />
          </button>

          {/* Search Input */}
          <div className="relative hidden w-full max-w-md sm:block">
            <Search
              size={19}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={localSearch}
              onChange={handleSearchInput}
              placeholder="Search users, providers, bookings..."
              className="w-full rounded-xl border border-line bg-surface-alt py-3 pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-alt text-ink transition-all hover:border-brand-500 hover:text-brand-500 cursor-pointer"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* Notifications Popover */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="Admin notifications"
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-alt text-muted transition hover:border-brand-500 hover:text-brand-500 cursor-pointer"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-surface" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-surface p-3 shadow-xl shadow-navy-950/10 dark:shadow-navy-950/50">
                <div className="mb-2 flex items-center justify-between border-b border-line pb-2">
                  <span className="text-xs font-extrabold text-ink">
                    Admin Alerts
                  </span>
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[11px] font-bold text-brand-500 dark:text-brand-300">
                    Live
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <Link
                    to="/admin/verification"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl bg-surface-alt p-2.5 text-ink transition hover:bg-brand-500/10 hover:text-brand-500 dark:hover:text-brand-300"
                  >
                    <p className="font-bold">Provider KYC Queue</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Pending verification requests review karein.
                    </p>
                  </Link>
                  <Link
                    to="/admin/support"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl bg-surface-alt p-2.5 text-ink transition hover:bg-brand-500/10 hover:text-brand-500 dark:hover:text-brand-300"
                  >
                    <p className="font-bold">Support Tickets</p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Open user aur provider queries check karein.
                    </p>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-9 w-px bg-line sm:block" />

          {/* Admin Profile & Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-surface-alt sm:gap-3 cursor-pointer"
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="h-10 w-10 rounded-xl object-cover ring-1 ring-line"
                />
              ) : (
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/20">
                  <ShieldCheck size={21} />
                </div>
              )}

              <div className="hidden text-left sm:block">
                <p className="max-w-[150px] truncate text-sm font-bold text-ink">
                  {displayName}
                </p>
                <p className="max-w-[160px] truncate text-xs text-muted">
                  {displaySubtext}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden text-muted transition-transform sm:block ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-line bg-surface p-1.5 shadow-xl shadow-navy-950/10 dark:shadow-navy-950/50">
                <Link
                  to="/admin/verification"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-alt hover:text-brand-500"
                >
                  <UserCheck size={15} className="text-brand-500" />
                  Verification Queue
                </Link>

                <Link
                  to="/admin/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-alt hover:text-brand-500"
                >
                  <Settings size={15} className="text-brand-500" />
                  Settings
                </Link>

                <Link
                  to="/admin/support"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-alt hover:text-brand-500"
                >
                  <HelpCircle size={15} className="text-brand-500" />
                  Help & Support
                </Link>

                <div className="my-1 h-px bg-line" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleSignOut();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-500 transition hover:bg-rose-500/10 cursor-pointer"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
