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
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              <Settings size={14} />
              Provider Settings
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900">
              Account Settings
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Apne working hours aur password manage karein.
            </p>
          </div>

          {!isVerified ? (
            <Link
              to="/provider/verification"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-700 ring-1 ring-amber-200 transition hover:bg-amber-100"
            >
              <AlertTriangle size={14} />
              Unverified · Complete KYC
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              <ShieldCheck size={14} />
              Verified Account
            </span>
          )}
        </div>

        {/* Working Hours Card */}
        <form
          onSubmit={handleSaveWorkingHours}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <Clock size={18} className="text-brand-600" />
            <div>
              <h2 className="text-base font-bold text-ink-900">
                Working Hours
              </h2>
              <p className="text-xs text-slate-500">
                Apne available days aur timings set karein.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Working Hours
            </label>
            <input
              type="text"
              value={workingHoursNote}
              onChange={(e) => setWorkingHoursNote(e.target.value)}
              placeholder="e.g. Mon–Sat, 9:00 AM – 7:00 PM"
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
            />
          </div>

          <div className="flex items-center justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={savingHours}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-50"
            >
              <Save size={16} />
              {savingHours ? "Saving..." : "Save Working Hours"}
            </button>
          </div>
        </form>

        {/* Password Card */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <Lock size={18} className="text-brand-600" />
            <div>
              <h2 className="text-base font-bold text-ink-900">
                Change Password
              </h2>
              <p className="text-xs text-slate-500">
                Apne account ka current password verify kar ke naya password set
                karein.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() =>
                handleSignOut(null, { redirectTo: "/login", callApi: true })
              }
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
            >
              <LogOut size={15} />
              Sign Out
            </button>

            <button
              type="submit"
              disabled={savingPass}
              className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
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
