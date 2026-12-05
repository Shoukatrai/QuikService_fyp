import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  Star,
  MapPin,
  ShieldCheck,
  Sparkles,
  Layers,
  CalendarCheck,
  MessageSquare,
  UserCheck,
  X,
  Calendar,
  Clock,
  FileText,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const formatPrice = (price) =>
  `Rs. ${Number(price || 0).toLocaleString("en-PK")}`;

function normalizeSingleService(raw) {
  const item = raw?.service || raw?.data || raw;
  if (!item || typeof item !== "object") return null;

  const providerObj =
    item.provider && typeof item.provider === "object"
      ? item.provider
      : item.providerId && typeof item.providerId === "object"
        ? item.providerId
        : null;

  const isVerified =
    typeof item.verified === "boolean"
      ? item.verified
      : typeof item.isVerified === "boolean"
        ? item.isVerified
        : Boolean(providerObj?.isVerified);

  return {
    id: item._id || item.id || "",
    title: item.title || item.name || "Untitled Service",
    category: item.category || "General",
    provider:
      item.providerName ||
      providerObj?.businessName ||
      providerObj?.name ||
      (typeof item.provider === "string" ? item.provider : "Verified Provider"),
    providerId:
      providerObj?._id ||
      providerObj?.id ||
      (typeof item.providerId === "string" ? item.providerId : "") ||
      (typeof item.provider === "string" ? item.provider : ""),
    rating: Number(item.rating ?? item.averageRating ?? 0) || 0,
    reviews: Number(item.reviews ?? item.reviewCount ?? 0) || 0,
    price: Number(item.price ?? item.startingPrice ?? 0) || 0,
    location: item.location || item.city || providerObj?.city || "Karachi",
    image: item.image || item.imageUrl || item.thumbnail || "",
    description: item.description || "No detailed description provided.",
    featured: Boolean(item.featured ?? item.isFeatured),
    verified: isVerified,
  };
}

function BookingModal({ isOpen, onClose, service }) {
  const [scheduledDate, setScheduledDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("Morning (9 AM - 12 PM)");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && service) {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      setScheduledDate((prev) => prev || tomorrow);
      setAddress((prev) => prev || service.location || "");
    }
  }, [isOpen, service]);

  if (!isOpen || !service) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!scheduledDate || !address.trim()) {
      toast.error("Please select a date and enter your service address.");
      return;
    }

    setSubmitting(true);
    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const payload = {
      serviceId: service.id,
      providerId: service.providerId,
      scheduledDate,
      timeSlot,
      address: address.trim(),
      notes: notes.trim(),
      amount: service.price,
    };

    try {
      const res = await axios.post(`${API_URL}/booking/create`, payload, {
        headers,
      });
      toast.success(
        res.data?.message ||
          "Booking request submitted! Track status updates in your dashboard.",
      );
      setNotes("");
      onClose();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to submit booking request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div>
            <h2
              id="booking-modal-title"
              className="text-lg font-extrabold text-ink-900 dark:text-white"
            >
              Book Service
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {service.title} • {service.provider}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="booking-date"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                <Calendar size={14} className="text-brand-600" />
                Preferred Date
              </label>
              <input
                id="booking-date"
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="booking-slot"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
              >
                <Clock size={14} className="text-brand-600" />
                Time Slot
              </label>
              <select
                id="booking-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Morning (9 AM - 12 PM)">
                  Morning (9 AM - 12 PM)
                </option>
                <option value="Afternoon (12 PM - 4 PM)">
                  Afternoon (12 PM - 4 PM)
                </option>
                <option value="Evening (4 PM - 8 PM)">
                  Evening (4 PM - 8 PM)
                </option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="booking-address"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              <MapPin size={14} className="text-brand-600" />
              Service Address / Area
            </label>
            <input
              id="booking-address"
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter house/street address and area..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="booking-notes"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300"
            >
              <FileText size={14} className="text-brand-600" />
              Problem Details / Notes
            </label>
            <textarea
              id="booking-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe what needs to be done..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/70">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Starting Estimate
            </span>
            <span className="text-base font-extrabold text-brand-700 dark:text-brand-400">
              {formatPrice(service.price)}
            </span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              <CalendarCheck size={16} />
              {submitting ? "Confirming..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [imgError, setImgError] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const fetchServiceDetails = useCallback(async () => {
    if (!id) {
      setErrorMsg("Invalid service ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setImgError(false);

    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const res = await axios.get(`${API_URL}/services/${id}`, { headers });
      const normalized = normalizeSingleService(res.data);

      if (!normalized) {
        setErrorMsg("Service details not found.");
        setService(null);
      } else {
        setService(normalized);
      }
    } catch (err) {
      try {
        const listRes = await axios.get(`${API_URL}/services`, { headers });
        const list =
          listRes.data?.services ||
          listRes.data?.data ||
          (Array.isArray(listRes.data) ? listRes.data : []);
        const matched = list.find(
          (item) => String(item._id || item.id) === String(id),
        );
        const normalized = normalizeSingleService(matched);

        if (normalized) {
          setService(normalized);
        } else {
          const msg =
            err.response?.data?.message || "Failed to load service details.";
          setErrorMsg(msg);
          toast.error(msg);
        }
      } catch {
        const msg =
          err.response?.data?.message || "Failed to load service details.";
        setErrorMsg(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchServiceDetails();
  }, [fetchServiceDetails]);

  const handleChatProvider = () => {
    if (!service) return;
    navigate("/customer/messages", {
      state: {
        providerId: service.providerId,
        providerName: service.provider,
        serviceId: service.id,
        serviceTitle: service.title,
      },
    });
  };

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-slate-50 pb-14 dark:bg-slate-950">
        <div className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex max-w-7xl items-center px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => navigate("/customer/services")}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-700 transition hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-brand-400"
            >
              <ArrowLeft size={16} />
              Back to Services
            </button>
          </div>
        </div>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-3">
              <div className="space-y-5 lg:col-span-2">
                <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
                <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
              </div>
              <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
            </div>
          ) : errorMsg || !service ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-extrabold text-ink-900 dark:text-white">
                Service Unavailable
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {errorMsg ||
                  "We could not find the requested service. It may have been removed or is inactive."}
              </p>
              <button
                type="button"
                onClick={() => navigate("/customer/services")}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
              >
                Browse All Services
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                  <div className="relative h-64 w-full bg-slate-100 dark:bg-slate-800 sm:h-80 md:h-96">
                    {service.image && !imgError ? (
                      <img
                        src={service.image}
                        alt={service.title}
                        onError={() => setImgError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                        <Layers size={48} />
                      </div>
                    )}

                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-950/75 px-3.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
                        {service.category}
                      </span>

                      {service.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-900">
                          <Sparkles size={13} />
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400">
                        <MapPin
                          size={16}
                          className="text-brand-600 dark:text-brand-400"
                        />
                        {service.location}
                      </div>

                      <div className="flex items-center gap-1.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                        <Star size={16} fill="#fbbf24" stroke="#fbbf24" />
                        {service.rating > 0 ? service.rating.toFixed(1) : "New"}
                        {service.reviews > 0 && (
                          <span className="font-normal text-slate-400">
                            ({service.reviews} reviews)
                          </span>
                        )}
                      </div>
                    </div>

                    <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900 dark:text-white sm:text-3xl">
                      {service.title}
                    </h1>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <UserCheck size={15} className="text-brand-600" />
                        {service.provider}
                      </span>

                      {service.verified && (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                          <ShieldCheck size={15} />
                          Verified Provider
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                  <h2 className="text-lg font-extrabold text-ink-900 dark:text-white">
                    About This Service
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
                    {service.description}
                  </p>
                </div>
              </div>

              <aside className="lg:sticky lg:top-24">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Starting Price
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-brand-700 dark:text-brand-400">
                    {formatPrice(service.price)}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setIsBookingModalOpen(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-700"
                    >
                      <CalendarCheck size={18} />
                      Book Service
                    </button>

                    <button
                      type="button"
                      onClick={handleChatProvider}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-brand-400"
                    >
                      <MessageSquare size={17} />
                      Message Provider
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </main>

        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          service={service}
        />
      </div>
    </CustomerLayout>
  );
}
