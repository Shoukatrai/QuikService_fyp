import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Zap,
  LayoutDashboard,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  Wallet,
  Star,
  Clock,
  ShieldCheck,
  UserRound,
  Settings,
  HelpCircle,
  LogOut,
  Lock,
  AlertTriangle,
  X,
  MessageCircle,
} from "lucide-react";
import { logoutUser } from "../../redux/slices/userSlice";

function readStoredUser() {
  try {
    const rawCookie = Cookies.get("user");
    if (rawCookie) return JSON.parse(rawCookie);
  } catch {
    // Ignore malformed cookie JSON
  }

  try {
    const rawLocal = localStorage.getItem("user");
    if (rawLocal) return JSON.parse(rawLocal);
  } catch {
    // Ignore malformed localStorage JSON
  }

  return null;
}

const navigation = [
  {
    title: "WORKSPACE",
    items: [
      {
        name: "Dashboard",
        path: "/provider/dashboard",
        icon: LayoutDashboard,
        allowedWhenUnverified: true,
      },
      {
        name: "Booking Requests",
        path: "/provider/bookings",
        icon: CalendarDays,
        allowedWhenUnverified: true,
      },
      {
        name: "Active Jobs",
        path: "/provider/jobs",
        icon: ClipboardList,
        allowedWhenUnverified: true,
      },
      {
        name: "My Services",
        path: "/provider/services",
        icon: BriefcaseBusiness,
        allowedWhenUnverified: true,
      },
      {
        name: "Messages",
        path: "/provider/messages",
        icon: MessageCircle,
        allowedWhenUnverified: true,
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
        allowedWhenUnverified: true,
      },
      {
        name: "Reviews",
        path: "/provider/reviews",
        icon: Star,
        allowedWhenUnverified: true,
      },
      {
        name: "Availability",
        path: "/provider/availability",
        icon: Clock,
        allowedWhenUnverified: true,
      },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      {
        name: "Verification",
        path: "/provider/verification",
        icon: ShieldCheck,
        onlyWhenUnverified: true,
        allowedWhenUnverified: true,
      },
      {
        name: "My Profile",
        path: "/provider/profile",
        icon: UserRound,
        allowedWhenUnverified: true,
      },
      {
        name: "Settings",
        path: "/provider/settings",
        icon: Settings,
        allowedWhenUnverified: true,
      },
      {
        name: "Help & Support",
        path: "/provider/support",
        icon: HelpCircle,
        allowedWhenUnverified: true,
      },
    ],
  },
];

const ProviderSidebar = ({ isOpen, onClose, user: propUser }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [lockedPromptItem, setLockedPromptItem] = useState(null);
  const reduxUser = useSelector((state) => state?.user?.user);

  const user = useMemo(
    () => propUser || reduxUser || readStoredUser(),
    [propUser, reduxUser],
  );

  const isVerified = Boolean(
    user?.isVerified ||
    user?.verificationStatus === "approved" ||
    user?.providerDetails?.isVerified,
  );

  const handleItemClick = (e, item) => {
    const isLocked = !isVerified && !item.allowedWhenUnverified;

    if (isLocked) {
      e.preventDefault();
      toast.warning("Pehle apni verification complete karein.");
      setLockedPromptItem(item.name);
      return;
    }

    onClose?.();
  };

  const handleSignOut = () => {
    Cookies.remove("token", { path: "/" });
    Cookies.remove("token");
    Cookies.remove("user", { path: "/" });
    Cookies.remove("user");

    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");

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
    transition-all duration-300
    lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0
    ${isOpen ? "translate-x-0" : "-translate-x-full"}
  `}
      >
        {/* Logo */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-6">
          <Link
            to="/provider/dashboard"
            onClick={(e) =>
              handleItemClick(e, {
                name: "Dashboard",
                allowedWhenUnverified: false,
              })
            }
            className="flex items-center gap-2.5"
          >
            <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/30">
              <Zap size={21} fill="currentColor" />

              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-brand-300 ring-2 ring-surface-alt" />
            </span>

            <span>
              <span className="block text-xl font-extrabold tracking-tight text-ink">
                Quik<span className="text-brand-500">Service</span>
              </span>

              <span className="text-[10px] font-bold tracking-[0.15em] text-muted">
                PROVIDER PORTAL
              </span>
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

        {/* Unverified Alert Banner */}
        {!isVerified && (
          <div className="mx-4 mt-4 rounded-xl border border-amber-500/30 bg-amber-500/15 p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              <AlertTriangle size={14} className="shrink-0" />
              Verification Required
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-700/90 dark:text-amber-200/80">
              Bookings aur baaqi options unlock karne ke liye pehle verification
              mukammal karein.
            </p>
            <Link
              to="/provider/verification"
              onClick={onClose}
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-amber-600"
            >
              <ShieldCheck size={13} />
              Complete Verification
            </Link>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-6">
          {navigation.map((group) => {
            const visibleItems = group.items.filter((item) => {
              if (item.onlyWhenUnverified && isVerified) return false;
              return true;
            });

            if (!visibleItems.length) return null;

            return (
              <div key={group.title}>
                <p className="mb-3 px-3 text-[11px] font-bold tracking-[0.15em] text-muted">
                  {group.title}
                </p>

                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isLocked = !isVerified && !item.allowedWhenUnverified;

                    const isActive =
                      !isLocked &&
                      (pathname === item.path ||
                        (item.path !== "/provider/dashboard" &&
                          pathname.startsWith(item.path + "/")));

                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        aria-disabled={isLocked}
                        onClick={(e) => handleItemClick(e, item)}
                        className={`
                    group flex items-center gap-3 rounded-xl
                    px-3.5 py-3 text-sm font-semibold
                    transition-all duration-200
                    ${
                      isLocked
                        ? "cursor-not-allowed text-muted/60 opacity-65 hover:bg-surface/60"
                        : isActive
                          ? "bg-brand-500/15 text-brand-600 dark:text-brand-300 shadow-sm"
                          : "text-muted hover:bg-surface hover:text-ink"
                    }
                  `}
                      >
                        <Icon
                          size={19}
                          className={
                            isLocked
                              ? "text-muted/60"
                              : isActive
                                ? "text-brand-500 dark:text-brand-400"
                                : "text-muted group-hover:text-brand-500"
                          }
                        />

                        <span>{item.name}</span>

                        {isLocked ? (
                          <Lock
                            size={14}
                            className="ml-auto text-amber-600 dark:text-amber-400"
                          />
                        ) : (
                          isActive && (
                            <span className="ml-auto h-2 w-2 rounded-full bg-brand-500" />
                          )
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-line p-4">
          <div className="mb-3 rounded-xl border border-line bg-surface p-3">
            <p className="text-xs font-bold text-brand-600 dark:text-brand-300">
              {isVerified ? "Verified Provider" : "Account Status: Unverified"}
            </p>

            <p className="mt-1 text-[11px] leading-relaxed text-muted">
              {isVerified
                ? "Keep your services updated and respond to customer requests quickly."
                : "Sirf Profile, Settings aur Support open hain jab tak verification approve na ho."}
            </p>
          </div>

          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted transition hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
            onClick={handleSignOut}
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Locked Option Modal */}
      {lockedPromptItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-navy-950/20 dark:shadow-navy-950/70">
            <div className="flex items-start justify-between gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Lock size={20} />
              </div>
              <button
                type="button"
                onClick={() => setLockedPromptItem(null)}
                className="rounded-lg p-1 text-muted transition hover:bg-surface-alt hover:text-ink cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="mt-4 text-base font-bold text-ink">
              Pehle Verification Mukammal Karein
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink">{lockedPromptItem}</span>{" "}
              access karne ke liye pehle apni verification submit aur approve
              karwani hogi. Filhal aap{" "}
              <span className="font-semibold text-ink">Verification</span>,{" "}
              <span className="font-semibold text-ink">My Profile</span>, aur{" "}
              <span className="font-semibold text-ink">Settings</span> use kar
              sakte hain.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setLockedPromptItem(null)}
                className="rounded-xl border border-line bg-surface-alt px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-500 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = "/provider/verification";
                  setLockedPromptItem(null);
                  onClose?.();
                  navigate(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
              >
                <ShieldCheck size={15} />
                Go to Verification
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProviderSidebar;
