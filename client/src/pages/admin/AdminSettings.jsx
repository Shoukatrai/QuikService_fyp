import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Settings,
  ShieldCheck,
  Lock,
  Save,
  KeyRound,
  ArrowLeft,
  SlidersHorizontal,
  LogOut,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import { handleSignOut } from "../../utils/auth";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function getToken() {
  return Cookies.get("token") || localStorage.getItem("token") || "";
}

const AdminSettings = () => {
  const [platformSettings, setPlatformSettings] = useState({
    autoApproveProviders: false,
    requireDocumentForKyc: true,
    aiReviewModerationEnabled: true,
    supportNoticeBanner: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    const fetchAdminSettings = async () => {
      const token = getToken();
      setLoadingSettings(true);
      try {
        const { data } = await axios.get(`${API_URL}/admin/settings`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        });

        if (data?.settings) {
          setPlatformSettings((prev) => ({
            ...prev,
            autoApproveProviders: Boolean(data.settings.autoApproveProviders),
            requireDocumentForKyc: data.settings.requireDocumentForKyc ?? true,
            aiReviewModerationEnabled:
              data.settings.aiReviewModerationEnabled ?? true,
            supportNoticeBanner: data.settings.supportNoticeBanner || "",
          }));
        }
      } catch (err) {
        console.error("Failed to fetch admin settings:", err);
      } finally {
        setLoadingSettings(false);
      }
    };

    fetchAdminSettings();
  }, []);

  const handleToggle = (key) => {
    setPlatformSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSavePlatformSettings = async (e) => {
    e.preventDefault();
    const token = getToken();
    setSavingSettings(true);

    try {
      const payload = {
        autoApproveProviders: platformSettings.autoApproveProviders,
        requireDocumentForKyc: platformSettings.requireDocumentForKyc,
        aiReviewModerationEnabled: platformSettings.aiReviewModerationEnabled,
        supportNoticeBanner: platformSettings.supportNoticeBanner.trim(),
      };

      const { data } = await axios.put(`${API_URL}/admin/settings`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });

      if (data?.settings) {
        setPlatformSettings((prev) => ({ ...prev, ...data.settings }));
      }
      toast.success("Admin settings save ho gayi hain.");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Admin settings save karne mein masla aaya.",
      );
    } finally {
      setSavingSettings(false);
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

    const token = getToken();
    setSavingPass(true);
    try {
      const { data } = await axios.put(
        `${API_URL}/profile/password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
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
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-2xs transition-colors sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
            >
              <ArrowLeft size={14} />
              Back to Admin Overview
            </Link>

            <div className="mt-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">
                <Settings size={14} />
                Admin Configuration
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
              Admin Settings
            </h1>
            <p className="mt-1 text-sm text-muted">
              KYC verification rules, review moderation, aur admin account
              password manage karein.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400 sm:self-auto">
            <ShieldCheck size={14} />
            Administrator
          </span>
        </section>

        {/* Platform & KYC Controls */}
        <form
          onSubmit={handleSavePlatformSettings}
          className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-2xs transition-colors sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal size={18} className="text-brand-500" />
              <div>
                <h2 className="text-base font-bold text-ink">
                  Platform &amp; Verification Rules
                </h2>
                <p className="text-xs text-muted">
                  Provider onboarding aur review moderation preferences.
                </p>
              </div>
            </div>
            {loadingSettings && (
              <span className="text-xs text-muted">Loading...</span>
            )}
          </div>

          <div className="space-y-4">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-surface-alt p-4 transition hover:border-brand-500/40">
              <div>
                <p className="text-sm font-bold text-ink">
                  Require Verification Document for KYC
                </p>
                <p className="text-xs text-muted">
                  Provider KYC submit karte waqt document attach karna mandatory
                  rakhein.
                </p>
              </div>
              <input
                type="checkbox"
                checked={platformSettings.requireDocumentForKyc}
                onChange={() => handleToggle("requireDocumentForKyc")}
                className="h-4 w-4 accent-brand-500 cursor-pointer"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-surface-alt p-4 transition hover:border-brand-500/40">
              <div>
                <p className="text-sm font-bold text-ink">
                  AI Review Moderation &amp; Flagging
                </p>
                <p className="text-xs text-muted">
                  Suspicious ya abusive reviews ko automatic flag kar ke admin
                  review ke liye queue karein.
                </p>
              </div>
              <input
                type="checkbox"
                checked={platformSettings.aiReviewModerationEnabled}
                onChange={() => handleToggle("aiReviewModerationEnabled")}
                className="h-4 w-4 accent-brand-500 cursor-pointer"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-surface-alt p-4 transition hover:border-brand-500/40">
              <div>
                <p className="text-sm font-bold text-ink">
                  Auto-Approve Provider Applications
                </p>
                <p className="text-xs text-muted">
                  Production/FYP mein manual review ke liye off rakhna behtar
                  hai.
                </p>
              </div>
              <input
                type="checkbox"
                checked={platformSettings.autoApproveProviders}
                onChange={() => handleToggle("autoApproveProviders")}
                className="h-4 w-4 accent-brand-500 cursor-pointer"
              />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              Platform Notice / Announcement Note
            </label>
            <input
              type="text"
              maxLength={200}
              value={platformSettings.supportNoticeBanner}
              onChange={(e) =>
                setPlatformSettings((prev) => ({
                  ...prev,
                  supportNoticeBanner: e.target.value,
                }))
              }
              placeholder="e.g. KYC reviews are processed within 24 hours."
              className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />
          </div>

          <div className="flex justify-end border-t border-line pt-4">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Save size={16} />
              {savingSettings ? "Saving..." : "Save Admin Settings"}
            </button>
          </div>
        </form>

        {/* Admin Password Change */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-2xs transition-colors sm:p-8"
        >
          <div className="flex items-center gap-2.5 border-b border-line pb-4">
            <Lock size={18} className="text-brand-500" />
            <div>
              <h2 className="text-base font-bold text-ink">
                Change Admin Password
              </h2>
              <p className="text-xs text-muted">
                Admin account ka password update karein.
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
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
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
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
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
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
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
    </AdminLayout>
  );
};

export default AdminSettings;
