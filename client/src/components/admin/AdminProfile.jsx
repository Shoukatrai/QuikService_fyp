import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Save,
  ArrowLeft,
  Camera,
  FileText,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function getToken() {
  return Cookies.get("token") || localStorage.getItem("token") || "";
}

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveStoredUser(updatedUser) {
  const existing = getStoredUser() || {};
  const merged = { ...existing, ...updatedUser };
  const serialized = JSON.stringify(merged);

  localStorage.setItem("user", serialized);
  Cookies.set("user", serialized, { expires: 7 });
  window.dispatchEvent(new Event("storage"));
}

const AdminProfile = () => {
  const initialUser = getStoredUser();

  const [formData, setFormData] = useState({
    name: initialUser?.name || "",
    email: initialUser?.email || "",
    phone: initialUser?.phone || "",
    bio: initialUser?.bio || "",
    avatar: initialUser?.avatar || "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = getToken();
      setLoading(true);
      try {
        const { data } = await axios.get(`${API_URL}/profile`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        });

        const user = data?.user || data?.profile || data;
        if (user && typeof user === "object") {
          setFormData({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            bio: user.bio || "",
            avatar: user.avatar || "",
          });
          saveStoredUser(user);
        }
      } catch (err) {
        console.error("Failed to fetch admin profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Sirf image file (JPG, PNG, WEBP) select karein.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Avatar image 2 MB se kam honi chahiye.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, avatar: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Name zaroori hai.");
      return;
    }

    const token = getToken();
    setSaving(true);

    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        bio: formData.bio.trim(),
        avatar: formData.avatar,
      };

      const { data } = await axios.put(`${API_URL}/profile`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });

      const updated = data?.user || data?.profile || payload;
      saveStoredUser(updated);
      toast.success("Admin profile update ho gaya hai.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Profile update karne mein masla aaya.",
      );
    } finally {
      setSaving(false);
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
                <User size={14} />
                Admin Account
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
              Admin Profile
            </h1>
            <p className="mt-1 text-sm text-muted">
              Apni profile details aur avatar update karein jo header mein show
              hoti hain.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-400 sm:self-auto">
            <ShieldCheck size={14} />
            Administrator
          </span>
        </section>

        {/* Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-line bg-surface p-6 shadow-2xs transition-colors sm:p-8"
        >
          {/* Avatar Section */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
            <div className="flex items-center gap-4">
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt={formData.name || "Admin Avatar"}
                  className="h-20 w-20 rounded-2xl object-cover ring-2 ring-brand-500/30"
                />
              ) : (
                <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/20">
                  <ShieldCheck size={34} />
                </div>
              )}

              <div>
                <h2 className="text-base font-bold text-ink">
                  {formData.name || "Administrator"}
                </h2>
                <p className="text-xs text-muted">
                  {formData.email || "Admin account"}
                </p>

                <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-alt px-3 py-1.5 text-xs font-bold text-ink transition hover:border-brand-500 hover:text-brand-500">
                  <Camera size={14} className="text-brand-500" />
                  Change Avatar
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {loading && (
              <span className="text-xs text-muted">Loading profile...</span>
            )}
          </div>

          {/* Form Inputs */}
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Full Name */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <User size={14} className="text-brand-500" />
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Enter admin name"
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>

            {/* Email Address (Disabled) */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <Mail size={14} className="text-brand-500" />
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-line bg-surface-alt/50 px-3.5 py-2.5 text-sm text-muted opacity-75 outline-none"
              />
            </div>

            {/* Phone Number */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <Phone size={14} className="text-brand-500" />
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+92 300 0000000"
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>

            {/* Bio */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                <FileText size={14} className="text-brand-500" />
                Bio / Role Notes
              </label>
              <textarea
                rows={4}
                value={formData.bio}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, bio: e.target.value }))
                }
                placeholder="Write a short note about your admin role..."
                className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex justify-end border-t border-line pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminProfile;
