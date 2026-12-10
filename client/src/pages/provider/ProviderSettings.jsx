import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Settings,
  Clock,
  Lock,
  ShieldCheck,
  AlertTriangle,
  Save,
  KeyRound,
  LogOut,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";
import { handleSignOut } from "../../utils/auth";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const ProviderSettings = () => {
  const [user, setUser] = useState(() => getStoredUser());

  const [workingHoursNote, setWorkingHoursNote] = useState(
    user?.workingHoursNote || "Mon–Sat, 9:00 AM – 7:00 PM",
  );

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [savingHours, setSavingHours] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    const syncUser = () => {
      const latest = getStoredUser();
      if (latest) {
        setUser(latest);
        if (latest.workingHoursNote !== undefined) {
          setWorkingHoursNote(latest.workingHoursNote);
        }
      }
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("focus", syncUser);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("focus", syncUser);
    };
  }, []);

  const status = String(
    user?.verificationStatus || (user?.isVerified ? "approved" : "incomplete"),
  ).toLowerCase();
  const isVerified = Boolean(user?.isVerified || status === "approved");

  const getAuthHeaders = () => {
    const token = Cookies.get("token") || localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleSaveWorkingHours = async (e) => {
    e.preventDefault();
    if (!workingHoursNote.trim()) {
      toast.error("Working hours enter karein.");
      return;
    }

    setSavingHours(true);
    try {
      const payload = { workingHoursNote: workingHoursNote.trim() };
      const { data } = await axios.put(
        `${API_URL}/providers/settings`,
        payload,
        {
          headers: getAuthHeaders(),
          withCredentials: true,
        },
      );

      const updatedUser = data?.user || { ...user, ...payload };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      Cookies.set("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      window.dispatchEvent(new Event("storage"));

      toast.success("Working hours save ho gaye hain.");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Working hours save karne mein masla aaya.",
      );
    } finally {
      setSavingHours(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword.length < 8) {
      toast.error("Naya password kam az kam 8 characters ka hona chahiye.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password aur confirm password match nahi kar rahe.");
      return;
    }

    setSavingPass(true);
    try {
      const { data } = await axios.put(
        `${API_URL}/profile/password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        {
          headers: getAuthHeaders(),
          withCredentials: true,
        },
      );

      toast.success(
        data?.message || "Password successfully change ho gaya hai.",
      );
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Password change karne mein masla aaya.",
      );
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <SellerLayout>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">
              <Settings size={14} />
              Provider Settings
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
              Account Settings
            </h1>
            <p className="mt-1 text-sm text-muted">
              Apne working hours aur password manage karein.
            </p>
          </div>

          {!isVerified ? (
            <Link
              to="/provider/verification"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-600 ring-1 ring-amber-500/30 transition hover:bg-amber-500/25 dark:text-amber-400"
            >
              <AlertTriangle size={14} />
              Unverified · Complete KYC
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400">
              <ShieldCheck size={14} />
              Verified Account
            </span>
          )}
        </div>

        {/* Working Hours Card */}
        <form
          onSubmit={handleSaveWorkingHours}
          className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors sm:p-8"
        >
          <div className="flex items-center gap-2.5 border-b border-line pb-4">
            <Clock size={18} className="text-brand-500" />
            <div>
              <h2 className="text-base font-bold text-ink">Working Hours</h2>
              <p className="text-xs text-muted">
                Apne available days aur timings set karein.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              Working Hours
            </label>
            <input
              type="text"
              value={workingHoursNote}
              onChange={(e) => setWorkingHoursNote(e.target.value)}
              placeholder="e.g. Mon–Sat, 9:00 AM – 7:00 PM"
              required
              className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
          </div>

          <div className="flex items-center justify-end border-t border-line pt-4">
            <button
              type="submit"
              disabled={savingHours}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Save size={16} />
              {savingHours ? "Saving..." : "Save Working Hours"}
            </button>
          </div>
        </form>

        {/* Password Card */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors sm:p-8"
        >
          <div className="flex items-center gap-2.5 border-b border-line pb-4">
            <Lock size={18} className="text-brand-500" />
            <div>
              <h2 className="text-base font-bold text-ink">Change Password</h2>
              <p className="text-xs text-muted">
                Apne account ka current password verify kar ke naya password set
                karein.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink">
                Current Password
              </label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
                required
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink">
                New Password
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
                required
                minLength={8}
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink">
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
                required
                minLength={8}
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={() =>
                handleSignOut(null, { redirectTo: "/login", callApi: true })
              }
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400 cursor-pointer"
            >
              <LogOut size={15} />
              Sign Out
            </button>

            <button
              type="submit"
              disabled={savingPass}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <KeyRound size={15} />
              {savingPass ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </SellerLayout>
  );
};

export default ProviderSettings;
