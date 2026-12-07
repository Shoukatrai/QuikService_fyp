import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  ShieldCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Briefcase,
  MapPin,
  FileText,
  Send,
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

const ProviderVerification = () => {
  const [user, setUser] = useState(() => getStoredUser());

  const [form, setForm] = useState({
    cnic: "",
    primaryCategory: user?.primaryCategory || "",
    serviceArea: user?.serviceArea || "",
    experienceYears: user?.experienceYears || "",
    verificationDocument: user?.verificationDocument || "",
    bio: user?.bio || "",
  });

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const syncUser = () => {
      const latest = getStoredUser();
      if (latest) {
        setUser(latest);
        setForm((prev) => ({
          ...prev,
          primaryCategory: latest.primaryCategory || prev.primaryCategory,
          serviceArea: latest.serviceArea || prev.serviceArea,
          experienceYears:
            latest.experienceYears !== undefined
              ? latest.experienceYears
              : prev.experienceYears,
          verificationDocument:
            latest.verificationDocument || prev.verificationDocument,
          bio: latest.bio || prev.bio,
        }));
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
  const isPending = status === "pending";
  const isRejected = status === "rejected";

  const formatCnic = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 13);
    if (digits.length <= 5) return digits;
    if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "cnic" ? formatCnic(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cnicDigits = form.cnic.replace(/\D/g, "");
    if (cnicDigits.length !== 13) {
      toast.error(
        "Valid 13-digit CNIC number enter karein (e.g. 42101-1234567-1).",
      );
      return;
    }
    if (!form.primaryCategory || !form.serviceArea.trim()) {
      toast.error("Primary category aur service area lazmi hain.");
      return;
    }

    setSubmitting(true);
    try {
      const token = Cookies.get("token") || localStorage.getItem("token");
      const { data } = await axios.post(
        `${API_URL}/providers/verification`,
        {
          cnic: form.cnic.trim(),
          primaryCategory: form.primaryCategory,
          serviceArea: form.serviceArea.trim(),
          experienceYears: Number(form.experienceYears) || 0,
          verificationDocument: form.verificationDocument.trim(),
          bio: form.bio.trim(),
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        },
      );

      const updatedUser = data?.user || {
        ...user,
        primaryCategory: form.primaryCategory,
        serviceArea: form.serviceArea.trim(),
        experienceYears: Number(form.experienceYears) || 0,
        verificationDocument: form.verificationDocument.trim(),
        bio: form.bio.trim(),
        isVerified: false,
        verificationStatus: "pending",
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      Cookies.set("user", JSON.stringify(updatedUser));
      setUser(updatedUser);

      toast.success(
        "Verification request submit ho gayi hai! Admin review ke baad account unlock ho jayega.",
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Verification submit karne mein masla aaya.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SellerLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
              <ShieldCheck size={14} />
              Provider KYC Verification
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900">
              Account Verification
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Apni identity aur service details verify karwayein taake bookings
              aur dashboard features unlock ho sakein.
            </p>
          </div>

          {/* Status Pill */}
          <div>
            {isVerified && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 size={15} />
                Approved & Verified
              </span>
            )}
            {isPending && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                <Clock size={15} />
                Under Admin Review
              </span>
            )}
            {isRejected && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 ring-1 ring-red-200">
                <AlertCircle size={15} />
                Rejected — Resubmit
              </span>
            )}
          </div>
        </div>

        {/* State 1: Already Verified */}
        {isVerified && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
            <div className="flex items-start gap-3.5">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h2 className="text-base font-bold text-emerald-950">
                  Aapka Provider Account Verified Hai
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                  Ab aap apni services list kar sakte hain, customer booking
                  requests accept kar sakte hain, aur active jobs manage kar
                  sakte hain.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* State 2: Pending Review */}
        {!isVerified && isPending && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-6">
            <div className="flex items-start gap-3.5">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-500 text-white">
                <Clock size={22} />
              </div>
              <div>
                <h2 className="text-base font-bold text-amber-950">
                  Verification Request Admin Review Mein Hai
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-amber-800">
                  Aapki documents aur details submit ho chuki hain. Approval
                  milte hi sidebar ke sab options (Dashboard, Bookings,
                  Services, Earnings) automatically unlock ho jayenge.
                </p>
                <div className="mt-4 grid gap-2 rounded-xl border border-amber-200/80 bg-white/80 p-4 text-xs text-slate-700 sm:grid-cols-3">
                  <div>
                    <span className="block text-[11px] text-slate-400">
                      Category
                    </span>
                    <span className="font-bold">
                      {user?.primaryCategory || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400">
                      Service Area
                    </span>
                    <span className="font-bold">
                      {user?.serviceArea || "—"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-400">
                      Status
                    </span>
                    <span className="font-bold text-amber-700">
                      Pending Approval
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* State 3: Incomplete / Unverified or Rejected Form */}
        {!isVerified && !isPending && (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8"
          >
            {isRejected && user?.rejectionReason && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                <p className="font-bold">Previous Submission Rejected:</p>
                <p className="mt-1">{user.rejectionReason}</p>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              {/* CNIC */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <CreditCard size={14} className="text-brand-600" />
                  CNIC Number *
                </label>
                <input
                  type="text"
                  name="cnic"
                  value={form.cnic}
                  onChange={handleChange}
                  placeholder="42101-1234567-1"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  13-digit Pakistani CNIC (privacy protected, sirf admin
                  verification ke liye)
                </p>
              </div>

              {/* Primary Category */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Briefcase size={14} className="text-brand-600" />
                  Primary Service Category *
                </label>
                <select
                  name="primaryCategory"
                  value={form.primaryCategory}
                  onChange={handleChange}
                  required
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

              {/* Service Area */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <MapPin size={14} className="text-brand-600" />
                  Service Area / City *
                </label>
                <input
                  type="text"
                  name="serviceArea"
                  value={form.serviceArea}
                  onChange={handleChange}
                  placeholder="e.g. Gulshan-e-Iqbal, Karachi"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
                />
              </div>

              {/* Experience */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Clock size={14} className="text-brand-600" />
                  Experience (Years)
                </label>
                <input
                  type="number"
                  name="experienceYears"
                  min="0"
                  max="50"
                  value={form.experienceYears}
                  onChange={handleChange}
                  placeholder="e.g. 3"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
                />
              </div>
            </div>

            {/* Bio / Skills Summary */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <FileText size={14} className="text-brand-600" />
                Work Experience & Skills Summary
              </label>
              <textarea
                name="bio"
                rows={3}
                value={form.bio}
                onChange={handleChange}
                placeholder="Apne kaam, tools, aur expertise ke baray mein mukhtasir likhein..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
              />
            </div>

            <div className="flex items-center justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 disabled:opacity-50"
              >
                <Send size={16} />
                {submitting ? "Submitting..." : "Submit for Verification"}
              </button>
            </div>
          </form>
        )}
      </div>
    </SellerLayout>
  );
};

export default ProviderVerification;
