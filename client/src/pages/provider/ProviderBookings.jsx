import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  CalendarCheck2,
  Search,
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  User,
  Phone,
  DollarSign,
  Layers,
  MessageSquare,
  Navigation,
  Wrench,
  FileText,
  X,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const STATUS_META = {
  pending: {
    label: "Pending Request",
    badgeClass: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    icon: Clock,
  },
  accepted: {
    label: "Accepted",
    badgeClass: "bg-brand-50 text-brand-700 ring-1 ring-brand-200",
    icon: CheckCircle2,
  },
  on_the_way: {
    label: "On the Way",
    badgeClass: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    icon: Navigation,
  },
  in_progress: {
    label: "In Progress",
    badgeClass: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
    icon: Wrench,
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Declined",
    badgeClass: "bg-red-50 text-red-700 ring-1 ring-red-200",
    icon: XCircle,
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
    icon: XCircle,
  },
};

const NEXT_MILESTONE = {
  accepted: { status: "on_the_way", label: "Mark On the Way" },
  on_the_way: { status: "in_progress", label: "Start Work" },
  in_progress: { status: "completed", label: "Mark Completed" },
};

function normalizeBooking(item, idx = 0) {
  const customer = item.customer || item.customerId || {};
  const service = item.service || item.serviceId || {};

  return {
    id: item._id || item.id || `BK-${idx + 1}`,
    bookingCode:
      item.bookingCode ||
      (item._id
        ? `BK-${item._id.toString().slice(-6).toUpperCase()}`
        : `BK-${100 + idx}`),
    serviceTitle:
      item.serviceTitle || service.title || service.name || "Service Request",
    category: item.category || service.category || "General",
    customerName: item.customerName || customer.name || "Customer",
    customerPhone: item.customerPhone || customer.phone || "Not provided",
    address: item.address || item.location || "Address not specified",
    scheduledDate: item.scheduledDate
      ? new Date(item.scheduledDate).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : item.date || "Flexible Date",
    scheduledTime: item.scheduledTime || item.timeSlot || "Anytime",
    price: Number(item.price ?? item.totalAmount ?? service.price ?? 0),
    notes: item.notes || item.instructions || "",
    status: (item.status || "pending").toLowerCase(),
    createdAt: item.createdAt
      ? new Date(item.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : "Recent",
  };
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.badgeClass}`}
    >
      <Icon size={13} />
      {meta.label}
    </span>
  );
}

const ProviderBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("pending"); // pending | active | completed | cancelled | all
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchBookings = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setBookings([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/provider/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.bookings || res.data;
      if (Array.isArray(list)) {
        setBookings(list.map((item, idx) => normalizeBooking(item, idx)));
      } else {
        setBookings([]);
      }
    } catch (err) {
      console.error("Error fetching provider bookings:", err);
      setBookings([]);
      toast.error(
        err.response?.data?.message || "Failed to load booking requests.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusUpdate = async (booking, nextStatus) => {
    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again to update booking status.");
      return;
    }

    const previousBookings = bookings;
    setUpdatingId(booking.id);

    setBookings((prev) =>
      prev.map((item) =>
        item.id === booking.id ? { ...item, status: nextStatus } : item,
      ),
    );

    if (selectedBooking?.id === booking.id) {
      setSelectedBooking((prev) =>
        prev ? { ...prev, status: nextStatus } : null,
      );
    }

    try {
      await axios.patch(
        `${API_URL}/provider/bookings/${booking.id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const label = STATUS_META[nextStatus]?.label || nextStatus;
      toast.success(`Booking ${booking.bookingCode} marked as ${label}.`);
    } catch (err) {
      console.error("Error updating booking status:", err);
      setBookings(previousBookings);
      if (selectedBooking?.id === booking.id) {
        setSelectedBooking(booking);
      }
      toast.error(
        err.response?.data?.message || "Could not update booking status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const activeCount = bookings.filter((b) =>
    ["accepted", "on_the_way", "in_progress"].includes(b.status),
  ).length;
  const completedCount = bookings.filter(
    (b) => b.status === "completed",
  ).length;
  const cancelledCount = bookings.filter((b) =>
    ["rejected", "cancelled"].includes(b.status),
  ).length;

  const filteredBookings = bookings.filter((b) => {
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "pending" && b.status === "pending") ||
      (activeTab === "active" &&
        ["accepted", "on_the_way", "in_progress"].includes(b.status)) ||
      (activeTab === "completed" && b.status === "completed") ||
      (activeTab === "cancelled" &&
        ["rejected", "cancelled"].includes(b.status));

    if (!matchesTab) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    return (
      b.bookingCode.toLowerCase().includes(q) ||
      b.serviceTitle.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q)
    );
  });

  return (
    <SellerLayout>
      <div className="space-y-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Section */}
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <Link
                to="/seller/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
              >
                <ArrowLeft size={14} />
                Back to Provider Dashboard
              </Link>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
                <CalendarCheck2 size={16} />
                BOOKING MANAGEMENT
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Booking Requests
              </h1>

              <p className="mt-1.5 text-sm text-muted">
                Review incoming customer requests, accept jobs, and update
                service milestones.
              </p>
            </div>

            <Link
              to="/provider/services"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600"
            >
              Manage My Services
            </Link>
          </section>

          {/* Filter Tabs & Search Bar */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors lg:flex-row lg:items-center lg:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "pending", label: `Pending (${pendingCount})` },
                { key: "active", label: `Active (${activeCount})` },
                { key: "completed", label: `Completed (${completedCount})` },
                { key: "cancelled", label: `Declined (${cancelledCount})` },
                { key: "all", label: `All (${bookings.length})` },
              ].map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-brand-500 text-white shadow-sm shadow-brand-600/20"
                        : "border border-line bg-surface-alt text-muted hover:border-brand-500/40 hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              {isLoading && (
                <span className="ml-2 text-xs font-medium text-muted">
                  Loading from database...
                </span>
              )}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer, service, ID..."
                className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
              />
            </div>
          </section>

          {/* Bookings Grid */}
          <section>
            {isLoading && bookings.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
                Loading booking requests...
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                  <CalendarCheck2 size={22} />
                </div>
                <h2 className="mt-3 text-base font-bold text-ink">
                  No booking requests found
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {searchQuery
                    ? "Try a different search keyword or clear the filter."
                    : `No bookings currently in "${activeTab}" status.`}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {filteredBookings.map((booking) => {
                  const isBusy = updatingId === booking.id;
                  const milestoneStep = NEXT_MILESTONE[booking.status];

                  return (
                    <div
                      key={booking.id}
                      className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
                    >
                      <div>
                        {/* Top Row */}
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-300">
                              <span className="rounded-md bg-brand-500/15 px-2 py-0.5 font-bold">
                                {booking.bookingCode}
                              </span>
                              <span className="inline-flex items-center gap-1 text-muted">
                                <Layers size={13} className="text-brand-500" />
                                {booking.category}
                              </span>
                            </div>

                            <h3 className="mt-1.5 text-lg font-bold text-ink">
                              {booking.serviceTitle}
                            </h3>
                          </div>

                          <StatusBadge status={booking.status} />
                        </div>

                        {/* Customer & Schedule Details */}
                        <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-line/60 bg-surface-alt p-3.5 text-xs sm:grid-cols-2">
                          <div className="flex items-center gap-2 text-ink">
                            <User
                              size={14}
                              className="shrink-0 text-brand-500"
                            />
                            <span className="font-semibold text-muted">
                              Customer:
                            </span>
                            <span className="truncate font-medium">
                              {booking.customerName}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-ink">
                            <Phone
                              size={14}
                              className="shrink-0 text-brand-500"
                            />
                            <span className="font-semibold text-muted">
                              Phone:
                            </span>
                            <span className="truncate font-medium">
                              {booking.customerPhone}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-ink">
                            <Clock
                              size={14}
                              className="shrink-0 text-brand-500"
                            />
                            <span className="font-semibold text-muted">
                              Slot:
                            </span>
                            <span className="truncate font-medium">
                              {booking.scheduledDate} · {booking.scheduledTime}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-ink">
                            <DollarSign
                              size={14}
                              className="shrink-0 text-brand-500"
                            />
                            <span className="font-semibold text-muted">
                              Amount:
                            </span>
                            <span className="font-bold text-ink">
                              PKR {booking.price.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-start gap-2 text-ink sm:col-span-2">
                            <MapPin
                              size={14}
                              className="mt-0.5 shrink-0 text-brand-500"
                            />
                            <span className="font-semibold text-muted">
                              Address:
                            </span>
                            <span className="line-clamp-1 font-medium">
                              {booking.address}
                            </span>
                          </div>
                        </div>

                        {booking.notes && (
                          <div className="mt-3 rounded-xl border border-line bg-surface-alt px-3.5 py-2 text-xs text-muted">
                            <span className="font-semibold text-ink">
                              Instructions:{" "}
                            </span>
                            {booking.notes}
                          </div>
                        )}
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(booking)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-muted transition hover:text-brand-500 cursor-pointer"
                          >
                            <FileText size={14} />
                            Details
                          </button>

                          {["accepted", "on_the_way", "in_progress"].includes(
                            booking.status,
                          ) && (
                            <Link
                              to={`/seller/chat/${booking.id}`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-brand-500 transition hover:text-brand-400 hover:underline"
                            >
                              <MessageSquare size={14} />
                              Chat
                            </Link>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {booking.status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusUpdate(booking, "accepted")
                                }
                                className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                              >
                                {isBusy ? "Saving..." : "Accept"}
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusUpdate(booking, "rejected")
                                }
                                className="rounded-xl border border-line bg-surface-alt px-3.5 py-2 text-xs font-bold text-ink transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                              >
                                {isBusy ? "Saving..." : "Decline"}
                              </button>
                            </>
                          )}

                          {milestoneStep && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusUpdate(
                                  booking,
                                  milestoneStep.status,
                                )
                              }
                              className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                            >
                              {isBusy ? "Updating..." : milestoneStep.label}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Booking Details Modal */}
        {selectedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-detail-title"
          >
            <div className="w-full max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-navy-950/20 dark:shadow-navy-950/70">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-400">
                    <CalendarCheck2 size={14} />
                    {selectedBooking.bookingCode}
                  </span>
                  <h2
                    id="booking-detail-title"
                    className="mt-1 text-xl font-extrabold text-ink"
                  >
                    {selectedBooking.serviceTitle}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-lg p-1.5 text-muted transition hover:bg-surface-alt hover:text-ink cursor-pointer"
                  aria-label="Close booking details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-5 space-y-3 text-xs text-ink">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-muted">Status</span>
                  <StatusBadge status={selectedBooking.status} />
                </div>

                <div className="space-y-2 rounded-xl border border-line/60 bg-surface-alt p-4">
                  <p>
                    <span className="font-semibold text-muted">Customer:</span>{" "}
                    {selectedBooking.customerName}
                  </p>
                  <p>
                    <span className="font-semibold text-muted">Phone:</span>{" "}
                    {selectedBooking.customerPhone}
                  </p>
                  <p>
                    <span className="font-semibold text-muted">Category:</span>{" "}
                    {selectedBooking.category}
                  </p>
                  <p>
                    <span className="font-semibold text-muted">Scheduled:</span>{" "}
                    {selectedBooking.scheduledDate} ·{" "}
                    {selectedBooking.scheduledTime}
                  </p>
                  <p>
                    <span className="font-semibold text-muted">Total Fee:</span>{" "}
                    PKR {selectedBooking.price.toLocaleString()}
                  </p>
                  <p>
                    <span className="font-semibold text-muted">Address:</span>{" "}
                    {selectedBooking.address}
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-surface-alt p-3.5">
                  <p className="font-bold text-ink">Customer Notes</p>
                  <p className="mt-1 whitespace-pre-line text-muted">
                    {selectedBooking.notes?.trim() ||
                      "No additional instructions."}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex justify-end border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SellerLayout>
  );
};

export default ProviderBookings;
