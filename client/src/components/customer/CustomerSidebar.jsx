import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  CalendarDays,
  MessageCircle,
  Star,
  Settings,
  HelpCircle,
  LogOut,
  X,
  Zap,
  User,
} from "lucide-react";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import Cookies from "js-cookie";
import { logoutUser } from "../../redux/slices/userSlice";
const navigation = [
  {
    title: "MAIN MENU",
    items: [
      {
        name: "Dashboard",
        path: "/customer/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Browse Services",
        path: "/customer/services",
        icon: Search,
      },
      {
        name: "My Bookings",
        path: "/customer/bookings",
        icon: CalendarDays,
      },
      {
        name: "Messages",
        path: "/customer/messages",
        icon: MessageCircle,
      },
      {
        name: "My Reviews",
        path: "/customer/reviews",
        icon: Star,
      },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      {
        name: "Settings",
        path: "/customer/settings",
        icon: Settings,
      },
      {
        name: "Profile",
        path: "/customer/profile",
        icon: User,
      },
      {
        name: "Help & Support",
        path: "/customer/support",
        icon: HelpCircle,
      },
    ],
  },
];

const CustomerSidebar = ({ isOpen, onClose }) => {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const handleLogout = () => {
    Cookies.remove("token", { path: "/" });
    Cookies.remove("token");

    dispatch(logoutUser());
    onClose?.();
    toast.info("Signed out successfully.");
    navigate("/login", { replace: true });
  };
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col
          border-r border-line bg-surface-alt
          transition-all duration-300 ease-in-out
          lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-6">
          <Link
            to="/customer/dashboard"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30">
              <Zap size={21} fill="currentColor" />
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-brand-300 ring-2 ring-surface-alt" />
            </span>

            <span className="text-xl font-extrabold tracking-tight text-ink">
              Quik<span className="text-brand-500">Service</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-surface hover:text-ink lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[11px] font-bold tracking-[0.15em] text-muted">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.path ||
                    (item.path !== "/customer/dashboard" &&
                      pathname.startsWith(item.path + "/"));

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={`
                        group flex items-center gap-3 rounded-xl
                        px-3.5 py-3 text-sm font-semibold
                        transition-all duration-200
                        ${
                          isActive
                            ? "bg-brand-500/15 text-brand-600 dark:text-brand-300 shadow-sm"
                            : "text-muted hover:bg-surface hover:text-ink"
                        }
                      `}
                    >
                      <Icon
                        size={19}
                        strokeWidth={2}
                        className={
                          isActive
                            ? "text-brand-500 dark:text-brand-400"
                            : "text-muted group-hover:text-brand-500"
                        }
                      />

                      <span>{item.name}</span>

                      {isActive && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-brand-500" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Profile / Logout */}
        <div className="shrink-0 border-t border-line p-4">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted transition hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
            onClick={() => {
              onClose?.();
              handleLogout();
            }}
          >
            <LogOut size={19} />
            Sign Out
          </button>

          <div className="mt-3 rounded-xl border border-line bg-surface p-3">
            <p className="text-xs font-bold text-brand-600 dark:text-brand-300">
              Need assistance?
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              Our support team is here to help you.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default CustomerSidebar;
