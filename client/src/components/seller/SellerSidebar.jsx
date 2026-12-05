import { Link, useLocation } from "react-router-dom";

import {
  Zap,
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  Wallet,
  Star,
  Clock,
  UserRound,
  Settings,
  HelpCircle,
  LogOut,
  X,
} from "lucide-react";
import { handleSignOut } from "../../utils/auth";

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      {
        name: "Dashboard",
        path: "/provider/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Booking Requests",
        path: "/provider/bookings",
        icon: CalendarDays,
      },
      {
        name: "Active Jobs",
        path: "/provider/jobs",
        icon: ClipboardList,
      },
      {
        name: "My Services",
        path: "/provider/services",
        icon: BriefcaseBusiness,
      },
    ],
  },
  {
    title: "BUSINESS",
    items: [
      {
        name: "Earnings",
        path: "/provider/earnings",
        icon: Wallet,
      },
      {
        name: "Reviews",
        path: "/provider/reviews",
        icon: Star,
      },
      {
        name: "Availability",
        path: "/provider/availability",
        icon: Clock,
      },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      {
        name: "My Profile",
        path: "/seller/profile",
        icon: UserRound,
      },
      {
        name: "Settings",
        path: "/seller/settings",
        icon: Settings,
      },
      {
        name: "Help & Support",
        path: "/seller/support",
        icon: HelpCircle,
      },
    ],
  },
];

const SellerSidebar = ({ isOpen, onClose }) => {
  const { pathname } = useLocation();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-ink-900/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col
          border-r border-slate-200 bg-white
          transition-transform duration-300
          lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 px-6">
          <Link
            to="/seller/dashboard"
            onClick={onClose}
            className="flex items-center gap-2.5"
          >
            <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30">
              <Zap size={21} fill="currentColor" />

              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-accent-500 ring-2 ring-white" />
            </span>

            <span>
              <span className="block text-xl font-extrabold tracking-tight text-ink-900">
                Quik<span className="text-brand-600">Service</span>
              </span>

              <span className="text-[10px] font-bold tracking-[0.15em] text-slate-400">
                SELLER PORTAL
              </span>
            </span>
          </Link>

          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[11px] font-bold tracking-[0.15em] text-slate-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const isActive =
                    pathname === item.path ||
                    (item.path !== "/seller/dashboard" &&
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
                            ? "bg-brand-50 text-brand-700 shadow-sm"
                            : "text-slate-600 hover:bg-slate-50 hover:text-brand-700"
                        }
                      `}
                    >
                      <Icon
                        size={19}
                        className={
                          isActive
                            ? "text-brand-600"
                            : "text-slate-400 group-hover:text-brand-600"
                        }
                      />

                      <span>{item.name}</span>

                      {isActive && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-brand-600" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-slate-100 p-4">
          <div className="mb-3 rounded-xl bg-brand-50 p-3">
            <p className="text-xs font-bold text-brand-700">
              Grow Your Business
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Keep your services updated and respond to customer requests
              quickly.
            </p>
          </div>

          <button
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
            onClick={() => {
              handleSignOut(null, { redirectTo: "/login", callApi: true });
            }}
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default SellerSidebar;
