import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  Sun,
  Moon,
  User,
  CalendarCheck,
  Settings,
  LogOut,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// User ke name se dynamic initials nikalne ka helper
const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const CustomerHeader = ({ onMenuClick }) => {
  const { isDark, toggleTheme } = useTheme();
  const user = useSelector((state) => state?.user?.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);

  // User object ke mutabiq avatar URL resolve karein
  const avatarUrl =
    user?.avatar || user?.profileImage || user?.image || user?.photo || "";
  const showAvatar = Boolean(avatarUrl) && !imgError;

  // Avatar URL change ho toh error state reset karein
  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  // Outside click ya Escape key par dropdown band karein
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(
      q
        ? `/customer/browse-services?search=${encodeURIComponent(q)}`
        : "/customer/browse-services",
    );
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`, {}, { withCredentials: true });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setMenuOpen(false);
      // Apne Redux auth slice ke logout action ke mutabiq adjust karein
      dispatch({ type: "user/logout" });
      navigate("/login");
    }
  };

  const displayName = user?.name || "Customer";
  const displayRole = user?.role || "customer";

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/80 backdrop-blur-xl transition-colors">
      <div className="flex h-[76px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-line bg-surface-alt text-ink transition hover:border-brand-500 hover:text-brand-500 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={21} />
          </button>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="relative hidden w-full max-w-md sm:block"
          >
            <Search
              size={19}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              aria-label="Search services"
              className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
          </form>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl border border-line bg-surface-alt text-ink transition-all hover:border-brand-500 hover:text-brand-500"
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* Notifications */}
          <Link
            to="/customer/notifications"
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface-alt text-muted transition hover:border-brand-500 hover:text-brand-500"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-surface" />
          </Link>

          <div className="hidden h-9 w-px bg-line sm:block" />

          {/* Logged-in User Profile & Avatar Dropdown */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-transparent p-1.5 transition hover:border-line hover:bg-surface-alt sm:gap-3"
              >
                {/* Avatar Image or Initials Fallback */}
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-lg shadow-brand-600/20 ring-2 ring-brand-500/20">
                  {showAvatar ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-sm font-bold text-white">
                      {getInitials(displayName)}
                    </span>
                  )}
                </div>

                {/* Name & Role */}
                <div className="hidden max-w-[140px] text-left sm:block">
                  <p className="truncate text-sm font-bold text-ink">
                    {displayName}
                  </p>
                  <p className="truncate text-xs capitalize text-muted">
                    {displayRole}
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`hidden text-muted transition-transform duration-200 sm:block ${
                    menuOpen ? "rotate-180 text-brand-500" : ""
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2.5 w-60 origin-top-right overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-2xl shadow-navy-950/20 backdrop-blur-xl dark:shadow-navy-950/60"
                >
                  {/* User Info Header */}
                  <div className="border-b border-line px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-ink">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-muted">
                        {user.email}
                      </p>
                    )}
                  </div>

                  <div className="py-1">
                    <Link
                      to="/customer/profile"
                      onClick={() => setMenuOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-surface-alt hover:text-brand-500 dark:hover:text-brand-300"
                    >
                      <User size={16} />
                      My Profile
                    </Link>

                    <Link
                      to="/customer/bookings"
                      onClick={() => setMenuOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-surface-alt hover:text-brand-500 dark:hover:text-brand-300"
                    >
                      <CalendarCheck size={16} />
                      My Bookings
                    </Link>

                    <Link
                      to="/customer/settings"
                      onClick={() => setMenuOpen(false)}
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink transition hover:bg-surface-alt hover:text-brand-500 dark:hover:text-brand-300"
                    >
                      <Settings size={16} />
                      Settings
                    </Link>
                  </div>

                  <div className="border-t border-line pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      role="menuitem"
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 px-4 py-2 text-xs font-bold text-white shadow-md shadow-brand-500/25 transition hover:from-brand-600 hover:to-brand-500 sm:text-sm"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default CustomerHeader;
