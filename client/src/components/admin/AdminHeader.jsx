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
} from "lucide-react";
import { handleSignOut } from "../../utils/auth";

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const AdminHeader = ({ onMenuClick, searchValue = "", onSearchChange }) => {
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
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="flex h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-ink-900 transition hover:bg-brand-100 hover:text-brand-700 lg:hidden"
          >
            <Menu size={21} />
          </button>

          <div className="relative hidden w-full max-w-md sm:block">
            <Search
              size={19}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={localSearch}
              onChange={handleSearchInput}
              placeholder="Search users, providers, bookings..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* Notifications Popover */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="Admin notifications"
              className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent-500 ring-2 ring-white" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-extrabold text-ink-900">
                    Admin Alerts
                  </span>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">
                    Live
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <Link
                    to="/admin/verification"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl bg-slate-50 p-2.5 text-slate-700 transition hover:bg-brand-50 hover:text-brand-800"
                  >
                    <p className="font-bold">Provider KYC Queue</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Pending verification requests review karein.
                    </p>
                  </Link>
                  <Link
                    to="/admin/support"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-xl bg-slate-50 p-2.5 text-slate-700 transition hover:bg-brand-50 hover:text-brand-800"
                  >
                    <p className="font-bold">Support Tickets</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Open user aur provider queries check karein.
                    </p>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-9 w-px bg-slate-200 sm:block" />

          {/* Admin Profile & Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-50 sm:gap-3"
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="h-10 w-10 rounded-xl object-cover ring-1 ring-slate-200"
                />
              ) : (
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/20">
                  <ShieldCheck size={21} />
                </div>
              )}

              <div className="hidden text-left sm:block">
                <p className="max-w-[150px] truncate text-sm font-bold text-ink-900">
                  {displayName}
                </p>
                <p className="max-w-[160px] truncate text-xs text-slate-500">
                  {displaySubtext}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden text-slate-400 transition-transform sm:block ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <Link
                  to="/admin/verification"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:text-ink-900"
                >
                  <UserCheck size={15} className="text-brand-600" />
                  Verification Queue
                </Link>

                <Link
                  to="/admin/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:text-ink-900"
                >
                  <Settings size={15} className="text-brand-600" />
                  Admin Settings
                </Link>

                <Link
                  to="/admin/support"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:text-ink-900"
                >
                  <HelpCircle size={15} className="text-brand-600" />
                  Support Tickets
                </Link>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleSignOut(null, {
                      redirectTo: "/login",
                      callApi: true,
                    });
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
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
