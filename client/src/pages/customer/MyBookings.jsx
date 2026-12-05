import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Clock,
  MapPin,
  Search,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ClipboardList,
  Layers,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const STATUS_META = {
  pending: {
    label: "Pending",
    style: "bg-amber-50 text-amber-700",
    icon: AlertCircle,
  },
  accepted: {
    label: "Accepted",
    style: "bg-brand-50 text-brand-700",
    icon: CheckCircle2,
  },
  on_the_way: {
    label: "On the Way",
    style: "bg-sky-50 text-sky-700",
    icon: AlertCircle,
  },
  in_progress: {
    label: "In Progress",
    style: "bg-indigo-50 text-indigo-700",
    icon: Clock,
  },
  completed: {
    label: "Completed",
    style: "bg-emerald-50 text-emerald-700",
    icon: CheckCircle2,
  },
  cancelled: {
    label: "Cancelled",
    style: "bg-red-50 text-red-600",
    icon: XCircle,
  },
  rejected: {
    label: "Rejected",
    style: "bg-red-50 text-red-600",
    icon: XCircle,
  },
};

function normalizeBooking(item, idx = 0) {
  const serviceObj =
    item.serviceId && typeof item.serviceId === "object"
      ? item.serviceId
      : item.service && typeof item.service === "object"
        ? item.service
        : null;

  const providerObj =
    item.providerId && typeof item.providerId === "object"
      ? item.providerId
      : item.provider && typeof item.provider === "object"
        ? item.provider
        : null;

  const rawStatus = String(item.status || "pending")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

  return {
    id: item._id || item.id || `BK-${idx + 1}`,
    code: String(item._id || item.id || `BK-${idx + 1}`)
      .slice(-6)
      .toUpperCase(),
    service:
      serviceObj?.title ||
      item.serviceTitle ||
      (typeof item.service === "string" ? item.service : "Service"),
    provider:
      providerObj?.businessName ||
      providerObj?.name ||
      item.providerName ||
      "Service Provider",
    date: item.scheduledDate || item.date || item.createdAt || "",
    time: item.timeSlot || item.time || "Flexible",
    location: item.address || item.location || "Karachi",
    price: Number(item.amount ?? item.price ?? serviceObj?.price ?? 0) || 0,
    status: STATUS_META[rawStatus] ? rawStatus : "pending",
    image: serviceObj?.image || item.image || "",
    notes: item.notes || "",
  };
}

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const filters = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "on_the_way", label: "On the Way" },
    { key: "in_progress", label: "In Progress" },
    { key: "completed", label: "Completed" },
    { key: "cancelled", label: "Cancelled" },
  ];

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const res = await axios.get(`${API_URL}/booking`, { headers });
      const rawList =
        res.data?.data ||
        res.data?.bookings ||
        (Array.isArray(res.data) ? res.data : []);

      setBookings(
        Array.isArray(rawList)
          ? rawList.map((b, i) => normalizeBooking(b, i))
          : [],
      );
    } catch (err) {
      setBookings([]);
      toast.error(err.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const query = search.toLowerCase().trim();

    return bookings.filter((booking) => {
      const matchesSearch =
        !query ||
        booking.service.toLowerCase().includes(query) ||
        booking.provider.toLowerCase().includes(query) ||
        String(booking.id).toLowerCase().includes(query) ||
        booking.code.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === "all" || booking.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [bookings, search, activeFilter]);

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );
    if (!confirmed) return;

    setCancellingId(bookingId);
    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      await axios.patch(
        `${API_URL}/booking/${bookingId}/status`,
        { status: "cancelled" },
        { headers },
      );

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: "cancelled" }
            : booking,
        ),
      );
      toast.success("Booking cancelled.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const stats = [
    {
      label: "Total Bookings",
      value: bookings.length,
      color: "text-ink-900",
    },
    {
      label: "Pending",
      value: bookings.filter((b) => b.status === "pending").length,
      color: "text-amber-600",
    },
    {
      label: "Active / Accepted",
      value: bookings.filter((b) =>
        ["accepted", "on_the_way", "in_progress"].includes(b.status),
      ).length,
      color: "text-brand-600",
    },
    {
      label: "Completed",
      value: bookings.filter((b) => b.status === "completed").length,
      color: "text-emerald-600",
    },
  ];

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-sm font-semibold text-brand-600">
                CUSTOMER DASHBOARD
              </p>
              <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
                My Bookings
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Track and manage all your service bookings.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm">
              <ClipboardList size={18} className="text-brand-600" />
              {bookings.length} Bookings
            </div>
          </div>

          {/* Stats */}
          <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
              >
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                  {stat.label}
                </p>
                <h2 className={`mt-2 text-2xl font-extrabold ${stat.color}`}>
                  {stat.value}
                </h2>
              </div>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="relative mb-4">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search service, provider or booking ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeFilter === filter.key
                      ? "bg-brand-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Booking List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-900">Your Bookings</h2>
              <span className="text-xs text-slate-500">
                {filteredBookings.length} results
              </span>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-36 animate-pulse rounded-2xl border border-slate-100 bg-white"
                  />
                ))}
              </div>
            ) : filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => {
                const meta = STATUS_META[booking.status] || STATUS_META.pending;
                const StatusIcon = meta.icon;
                const canCancel = ["pending", "accepted"].includes(
                  booking.status,
                );

                return (
                  <div
                    key={booking.id}
                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                      {booking.image ? (
                        <img
                          src={booking.image}
                          alt={booking.service}
                          className="h-44 w-full rounded-xl object-cover sm:h-28 sm:w-36"
                        />
                      ) : (
                        <div className="flex h-44 w-full items-center justify-center rounded-xl bg-brand-50 text-brand-600 sm:h-28 sm:w-36">
                          <Layers size={28} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-400">
                            #{booking.code}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${meta.style}`}
                          >
                            <StatusIcon size={13} />
                            {meta.label}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-ink-900">
                          {booking.service}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Provider: {booking.provider}
                        </p>

                        <div className="mt-3 flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:flex-wrap sm:gap-4 sm:text-sm">
                          {booking.date && (
                            <span className="flex items-center gap-1.5">
                              <CalendarDays
                                size={15}
                                className="text-brand-600"
                              />
                              {new Date(booking.date).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          )}

                          <span className="flex items-center gap-1.5">
                            <Clock size={15} className="text-brand-600" />
                            {booking.time}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <MapPin size={15} className="text-brand-600" />
                            {booking.location}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-row items-center justify-between border-t border-slate-100 pt-4 sm:min-w-36 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                        <div>
                          <p className="text-xs text-slate-400">Total Price</p>
                          <p className="mt-1 text-xl font-extrabold text-ink-900">
                            Rs. {booking.price.toLocaleString("en-PK")}
                          </p>
                        </div>

                        {canCancel ? (
                          <button
                            type="button"
                            disabled={cancellingId === booking.id}
                            onClick={() => cancelBooking(booking.id)}
                            className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {cancellingId === booking.id
                              ? "Cancelling..."
                              : "Cancel Booking"}
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">
                            No actions available
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <ClipboardList size={27} />
                </div>
                <h3 className="text-lg font-bold text-ink-900">
                  No bookings found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {bookings.length === 0
                    ? "You haven't placed any service bookings yet."
                    : "Try changing your search or selected filter."}
                </p>
                {bookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setActiveFilter("all");
                    }}
                    className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default MyBookings;
