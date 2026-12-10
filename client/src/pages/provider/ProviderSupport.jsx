import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  HelpCircle,
  MessageSquarePlus,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  Send,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const FAQS = [
  {
    q: "Verification approve hone se pehle kaunse options open rehte hain?",
    a: "Jab tak aapka account unverified ya pending hai, aap Verification, My Profile, Settings, aur Help & Support access kar sakte hain. Approval ke baad Dashboard, Booking Requests, Active Jobs, My Services, aur Earnings unlock ho jate hain.",
  },
  {
    q: "Customer booking accept karne ke baad milestone kaise update karte hain?",
    a: "Active Jobs section mein ja kar aap assigned booking ka status step-by-step update kar sakte hain (jaise Accepted -> On the Way -> In Progress -> Completed).",
  },
  {
    q: "Agar verification request reject ho jaye to kya karna hoga?",
    a: "Verification page par rejection reason show hoga. Aap apni CNIC, category, ya service area details correct kar ke dubara verification submit kar sakte hain.",
  },
  {
    q: "Working hours aur password kahan se change kar sakte hain?",
    a: "Sidebar ya header mein Settings page par ja kar aap apne working hours update aur current password change kar sakte hain.",
  },
];

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const ProviderSupport = () => {
  const [user, setUser] = useState(() => getStoredUser());
  const [openFaq, setOpenFaq] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const [form, setForm] = useState({
    subject: "",
    category: "Verification & Account",
    message: "",
  });

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      toast.error("Subject aur message dono likhna zaroori hai.");
      return;
    }

    setSubmitting(true);
    try {
      const token = Cookies.get("token") || localStorage.getItem("token");
      const { data } = await axios.post(
        `${API_URL}/support/tickets`,
        {
          subject: form.subject.trim(),
          category: form.category,
          message: form.message.trim(),
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        },
      );

      setSubmittedTicket(
        data?.ticket || {
          id: `QS-${Date.now().toString().slice(-5)}`,
          subject: form.subject.trim(),
          category: form.category,
        },
      );
      setForm({
        subject: "",
        category: "Verification & Account",
        message: "",
      });
      toast.success("Support request submit ho gayi hai.");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Support request bhejne mein masla aaya.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SellerLayout>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/15 px-3 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">
              <HelpCircle size={14} />
              Provider Support Center
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
              Help & Support
            </h1>
            <p className="mt-1 text-sm text-muted">
              Aksar pooche jane wale sawalat dekhein ya verification, bookings,
              ya account ke liye support message bhejein.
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

        <div className="grid gap-6 lg:grid-cols-12">
          {/* FAQs (Left 7 cols) */}
          <div className="space-y-3 rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors lg:col-span-7">
            <div className="mb-4 flex items-center gap-2 border-b border-line pb-4">
              <Sparkles size={18} className="text-brand-500" />
              <h2 className="text-base font-bold text-ink">
                Frequently Asked Questions
              </h2>
            </div>

            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-xl border border-line bg-surface-alt transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs font-bold text-ink transition hover:text-brand-500 sm:text-sm cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-muted transition-transform ${
                        isOpen ? "rotate-180 text-brand-500" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-line bg-surface px-4 py-3 text-xs leading-relaxed text-muted">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Contact / Ticket Form (Right 5 cols) */}
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm transition-colors lg:col-span-5">
            <div className="mb-4 flex items-center gap-2 border-b border-line pb-4">
              <MessageSquarePlus size={18} className="text-brand-500" />
              <div>
                <h2 className="text-base font-bold text-ink">
                  Send Support Request
                </h2>
                <p className="text-xs text-muted">
                  Apna masla mukhtasir likhein.
                </p>
              </div>
            </div>

            {submittedTicket && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 p-3.5 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                />
                <div>
                  <p className="font-bold">
                    Ticket #{submittedTicket.id || "Submitted"} Received
                  </p>
                  <p className="mt-0.5">Subject: {submittedTicket.subject}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink">
                  Topic / Category
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 cursor-pointer"
                >
                  <option
                    value="Verification & Account"
                    className="bg-surface text-ink"
                  >
                    Verification & Account
                  </option>
                  <option
                    value="Bookings & Milestones"
                    className="bg-surface text-ink"
                  >
                    Bookings & Milestones
                  </option>
                  <option
                    value="Earnings & Payouts"
                    className="bg-surface text-ink"
                  >
                    Earnings & Payouts
                  </option>
                  <option
                    value="Technical Issue"
                    className="bg-surface text-ink"
                  >
                    Technical Issue
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink">
                  Subject *
                </label>
                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="e.g. Verification status update"
                  required
                  className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-ink">
                  Message *
                </label>
                <textarea
                  name="message"
                  rows={4}
                  maxLength={600}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Apni query ya problem detail mein likhein..."
                  required
                  className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <Send size={15} />
                {submitting ? "Sending..." : "Submit Support Request"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </SellerLayout>
  );
};

export default ProviderSupport;
