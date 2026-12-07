import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  UserRound,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Clock,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Camera,
  Save,
  CheckCircle2,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const SERVICE_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "AC & Appliance Repair",
  "Home Cleaning",
  "Carpentry",
  "Painting",
  "IT & Computer Support",
  "Moving & Shifting",
];

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "P";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ProviderProfile = () => {
  const [user, setUser] = useState(() => getStoredUser());
  const [imgError, setImgError] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    avatar: user?.avatar || "",
    primaryCategory: user?.primaryCategory || "",
    serviceArea: user?.serviceArea || "",
    experienceYears: user?.experienceYears ?? "",
    bio: user?.bio || "",
  });

  useEffect(() => {
    const syncUser = () => {
      const latest = getStoredUser();
      if (latest) {
        setUser(latest);
        setForm({
          name: latest.name || "",
          phone: latest.phone || "",
          avatar: latest.avatar || "",
          primaryCategory: latest.primaryCategory || "",
          serviceArea: latest.serviceArea || "",
          experienceYears: latest.experienceYears ?? "",
          bio: latest.bio || "",
        });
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

  useEffect(() => {
    setImgError(false);
  }, [form.avatar]);

  const status = String(
    user?.verificationStatus || (user?.isVerified ? "approved" : "incomplete"),
  ).toLowerCase();

  const isVerified = Boolean(user?.isVerified || status === "approved");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Sirf image file (JPG, PNG, WEBP) select karein.");
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Avatar image ka size 1.5 MB se kam rakhein.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, avatar: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || form.name.trim().length < 2) {
      toast.error("Name kam az kam 2 characters ka hona chahiye.");
      return;
    }

    setSaving(true);
    try {
      const token = Cookies.get("token") || localStorage.getItem("token");
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        avatar: form.avatar.trim(),
        primaryCategory: form.primaryCategory,
        serviceArea: form.serviceArea.trim(),
        experienceYears: Number(form.experienceYears) || 0,
        bio: form.bio.trim(),
      };

      const { data } = await axios.put(
        `${API_URL}/providers/profile`,
        payload,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        },
      );

      const updatedUser = data?.user || {
        ...user,
        ...payload,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      Cookies.set("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      window.dispatchEvent(new Event("storage"));

      toast.success("Provider profile update ho gayi hai.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Profile update karne mein masla aaya.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SellerLayout>
      <div className="space-y-6">
        {/* Top Profile Summary Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {/* Avatar Preview */}
              <div className="relative">
                {form.avatar && !imgError ? (
                  <img
                    src={form.avatar}
                    alt={form.name || "Provider"}
                    onError={() => setImgError(true)}
                    className="h-20 w-20 rounded-2xl object-cover ring-4 ring-brand-50"
                  />
                ) : (
                  <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-2xl font-extrabold text-white shadow-lg shadow-brand-600/25">
                    {getInitials(form.name || user?.name)}
                  </div>
                )}

                <label
                  title="Change avatar"
                  className="absolute -bottom-1.5 -right-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-brand-500 hover:text-brand-600"
                >
                  <Camera size={15} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
                    {user?.name || "Provider Name"}
                  </h1>

                  {isVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 size={13} />
                      Verified Provider
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                      <AlertTriangle size={13} />
                      {status === "pending"
                        ? "Verification Pending"
                        : "Unverified"}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-slate-500">{user?.email}</p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold capitalize text-slate-700">
                    Role: {user?.role || "provider"}
                  </span>
                  {form.primaryCategory && (
                    <span className="rounded-lg bg-brand-50 px-2.5 py-1 font-semibold text-brand-700">
                      {form.primaryCategory}
                    </span>
                  )}
                  {form.serviceArea && (
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                      {form.serviceArea}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {!isVerified && (
              <Link
                to="/provider/verification"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600"
              >
                <ShieldCheck size={16} />
                {status === "pending"
                  ? "View Verification Status"
                  : "Complete Verification"}
              </Link>
            )}
          </div>
        </div>

        {/* Profile Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
        >
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-ink-900">
              Profile & Service Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Yeh details aapke provider account aur customer profile view mein
              nazar aati hain.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Full Name */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <UserRound size={14} className="text-brand-600" />
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              />
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Mail size={14} className="text-slate-400" />
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Phone size={14} className="text-brand-600" />
                Phone Number
              </label>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="0300-1234567"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              />
            </div>

            {/* Avatar URL */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Camera size={14} className="text-brand-600" />
                Avatar Image URL (or upload via camera icon)
              </label>
              <input
                type="text"
                name="avatar"
                value={form.avatar}
                onChange={handleChange}
                placeholder="https://example.com/avatar.jpg"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              />
            </div>

            {/* Primary Category */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Briefcase size={14} className="text-brand-600" />
                Primary Category
              </label>
              <select
                name="primaryCategory"
                value={form.primaryCategory}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              >
                <option value="">Select category...</option>
                {SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Service Area & Experience */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <MapPin size={14} className="text-brand-600" />
                  Service Area
                </label>
                <input
                  type="text"
                  name="serviceArea"
                  value={form.serviceArea}
                  onChange={handleChange}
                  placeholder="e.g. Gulshan-e-Iqbal, Karachi"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Clock size={14} className="text-brand-600" />
                  Exp. (Yrs)
                </label>
                <input
                  type="number"
                  name="experienceYears"
                  min="0"
                  max="60"
                  value={form.experienceYears}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
                />
              </div>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <FileText size={14} className="text-brand-600" />
              Bio / About Work
            </label>
            <textarea
              name="bio"
              rows={3}
              maxLength={400}
              value={form.bio}
              onChange={handleChange}
              placeholder="Apni services aur experience ke baray mein likhein..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
            />
            <p className="mt-1 text-right text-[11px] text-slate-400">
              {form.bio.length}/400
            </p>
          </div>

          <div className="flex items-center justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </SellerLayout>
  );
};

export default ProviderProfile;
