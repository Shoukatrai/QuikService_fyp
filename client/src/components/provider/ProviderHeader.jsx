import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Store,
  UserRound,
  Settings,
  LogOut,
  ShieldCheck,
  AlertTriangle,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { logoutUser } from "../../redux/slices/userSlice";

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ProviderHeader = ({
  onMenuClick,
  user: propUser,
  searchQuery = "",
  onSearchChange,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const menuRef = useRef(null);
  const { isDark, toggleTheme } = useTheme();
  const reduxUser = useSelector((state) => state?.user?.user);
  const user = propUser || reduxUser;

  useEffect(() => {
    setImgError(false);
  }, [user?.avatar]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const isVerified = useMemo(
    () =>
      Boolean(
        user?.isVerified ||
        user?.verificationStatus === "approved" ||
        user?.providerDetails?.isVerified,
      ),
    [user],
  );

  const displayName =
    user?.businessName || user?.shopName || user?.name || "Provider Account";
  const initials = getInitials(displayName);
  const searchValue = onSearchChange ? searchQuery : localSearch;

  const handleSearch = (e) => {
    const val = e.target.value;
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setLocalSearch(val);
    }
  };

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handleSignOut = () => {
    Cookies.remove("token");
    dispatch(logoutUser());
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/80 backdrop-blur-xl transition-colors">
      <div className="flex h-[76px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left */}
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-alt text-ink transition hover:border-brand-500 hover:text-brand-500 lg:hidden cursor-pointer"
            aria-label="Open sidebar"
          >
            <Menu size={21} />
          </button>

          <div className="relative hidden w-full max-w-md sm:block">
            <Search
              size={19}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={searchValue}
              onChange={handleSearch}
              placeholder="Search bookings, customers..."
              className="w-full rounded-xl border border-line bg-surface-alt py-3 pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
          </div>
        </div>

        {/* Right */}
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

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-alt text-muted transition hover:border-brand-500 hover:text-brand-500 cursor-pointer"
          >
            <Bell size={20} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-surface" />
          </button>

          <div className="hidden h-9 w-px bg-line sm:block" />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label="Provider profile menu"
              className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-surface-alt cursor-pointer"
            >
              {/* Avatar / Profile Icon */}
              {user?.avatar && !imgError ? (
                <img
                  src={user.avatar}
                  alt={displayName}
                  onError={() => setImgError(true)}
                  className="h-10 w-10 rounded-xl object-cover ring-2 ring-brand-500/25"
                />
              ) : initials ? (
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-extrabold text-white shadow-lg shadow-brand-600/20">
                  {initials}
                </span>
              ) : (
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/20">
                  <Store size={20} />
                </div>
              )}

              <div className="hidden text-left sm:block">
                <div className="flex items-center gap-2">
                  <p className="max-w-[150px] truncate text-sm font-bold text-ink">
                    {displayName}
                  </p>

                  {isVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400">
                      <ShieldCheck size={11} />
                      Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-400">
                      <AlertTriangle size={11} />
                      Unverified
                    </span>
                  )}
                </div>

                <p className="mt-0.5 text-xs text-muted">
                  {user?.email ||
                    (isVerified ? "Verified Provider" : "Verification Pending")}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden text-muted transition-transform sm:block ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown */}
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-line bg-surface p-1.5 shadow-xl shadow-navy-950/10 dark:shadow-navy-950/60">
                <div className="border-b border-line px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-ink">
                      {displayName}
                    </p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isVerified
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {isVerified ? "Verified" : "Unverified"}
                    </span>
                  </div>
                  {user?.email && (
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {user.email}
                    </p>
                  )}
                </div>

                <Link
                  to="/provider/profile"
                  onClick={() => setMenuOpen(false)}
                  className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink transition hover:bg-surface-alt hover:text-brand-500"
                >
                  <UserRound size={15} className="text-brand-500" />
                  Profile
                </Link>

                <Link
                  to="/provider/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink transition hover:bg-surface-alt hover:text-brand-500"
                >
                  <Settings size={15} className="text-muted" />
                  Settings
                </Link>

                {!isVerified && (
                  <Link
                    to="/provider/verification"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-amber-600 transition hover:bg-amber-500/15 dark:text-amber-400"
                  >
                    <ShieldCheck size={15} />
                    Complete Verification
                  </Link>
                )}

                <div className="my-1 border-t border-line" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleSignOut();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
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

export default ProviderHeader;
