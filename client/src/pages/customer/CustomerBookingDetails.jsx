import React, { useEffect, useState, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  User,
  Phone,
  Mail,
  Wallet,
  CheckCircle2,
  XCircle,
  Truck,
  Wrench,
  MessageSquare,
  FileText,
  AlertCircle,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const STATUS_STEPS = [
  { key: "pending", label: "Request Sent", icon: Clock3 },
  { key: "accepted", label: "Accepted", icon: CheckCircle2 },
  { key: "on_the_way", label: "On The Way", icon: Truck },
  { key: "in_progress", label: "In Progress", icon: Wrench },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
];

function formatStatusLabel(status) {
  return String(status || "pending")
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getStatusBadgeClass(status) {
  const s = String(status || "pending").toLowerCase();
  if (s === "completed") {
    return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
  }
  if (s === "cancelled" || s === "rejected") {
    return "bg-red-50 text-red-700 ring-1 ring-red-200";
  }
  if (s === "in_progress" || s === "on_the_way" || s === "accepted") {
    return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";
  }
  return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
}

const CustomerBookingDetails = ({ socket = null }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchBookingDetails = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token || !id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/booking/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = res.data?.booking || res.data;
      setBooking(data || null);
    } catch (err) {
      console.error("Failed to fetch booking details:", err);
      toast.error(
        err.response?.data?.message || "Could not load booking details.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBookingDetails();
  }, [fetchBookingDetails]);

  // Real-time Socket.io status listener
  useEffect(() => {
    if (!socket || !id) return;

    socket.emit("joinBooking", `booking_${id}`);

    const handleStatusUpdated = (payload) => {
      if (String(payload?.bookingId) === String(id)) {
        if (payload.booking) {
          setBooking(payload.booking);
        } else if (payload.status) {
          setBooking((prev) =>
            prev ? { ...prev, status: payload.status } : prev,
          );
        }
        toast.info(
          `Booking status updated to ${formatStatusLabel(payload.status)}.`,
        );
      }
    };

    socket.on("booking:statusUpdated", handleStatusUpdated);
    return () => {
      socket.off("booking:statusUpdated", handleStatusUpdated);
    };
  }, [socket, id]);

  const handleCancelBooking = async () => {
    if (!booking) return;
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );
    if (!confirmed) return;

    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again.");
      return;
    }

    setIsCancelling(true);
    try {
      const res = await axios.patch(
        `${API_URL}/bookings/${booking._id || id}/cancel`,
        { reason: "Cancelled by customer" },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updated = res.data?.booking;
      setBooking((prev) =>
        updated ? updated : { ...prev, status: "cancelled" },
      );
      toast.info("Booking cancelled.");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not cancel this booking.",
      );
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <CustomerLayout>
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading booking details...
        </div>
      </CustomerLayout>
    );
  }

  if (!booking) {
    return (
      <CustomerLayout>
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <AlertCircle size={28} className="mx-auto text-slate-400" />
          <h2 className="mt-3 text-lg font-bold text-ink-900">
            Booking not found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            The booking may have been removed or you do not have access to it.
          </p>
          <button
            type="button"
            onClick={() => navigate("/customer/bookings")}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            <ArrowLeft size={15} />
            Back to My Bookings
          </button>
        </div>
      </CustomerLayout>
    );
  }

  const rawStatus = String(booking.status || "pending").toLowerCase();
  const isTerminalNegative =
    rawStatus === "cancelled" || rawStatus === "rejected";
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === rawStatus);

  const serviceTitle =
    booking.serviceId?.title || booking.serviceTitle || "Home Service";
  const mainCategory =
    booking.serviceId?.category || booking.category || "General";
  const subCategory =
    booking.serviceId?.subCategory || booking.subCategory || "";

  const provider = booking.providerId || {};
  const amount = Number(
    booking.totalAmount ?? booking.price ?? booking.serviceId?.price ?? 0,
  );
  const scheduledDate =
    booking.scheduledDate || booking.date || booking.createdAt;
  const formattedDate = scheduledDate
    ? new Date(scheduledDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "Flexible";

  const canCancel = ["pending", "accepted"].includes(rawStatus);
  const bookingCode =
    booking.bookingCode ||
    `QS-${String(booking._id || id)
      .slice(-4)
      .toUpperCase()}`;

  return (
    <CustomerLayout>
      <div className="space-y-6">
        {/* Top Navigation & Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/customer/bookings"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
            >
              <ArrowLeft size={14} />
              Back to My Bookings
            </Link>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                {serviceTitle}
              </h1>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusBadgeClass(rawStatus)}`}
              >
                {formatStatusLabel(rawStatus)}
              </span>
            </div>

            <p className="mt-1 text-xs font-medium text-slate-500">
              Booking ID:{" "}
              <span className="font-bold text-ink-900">{bookingCode}</span> ·{" "}
              {mainCategory}
              {subCategory ? ` • ${subCategory}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/customer/messages?bookingId=${booking._id || id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700"
            >
              <MessageSquare size={15} />
              Chat with Provider
            </Link>

            {canCancel && (
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleCancelBooking}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
              >
                <XCircle size={15} />
                {isCancelling ? "Cancelling..." : "Cancel Booking"}
              </button>
            )}
          </div>
        </section>

        {/* Milestone Progress Tracker */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Service Progress
          </h2>

          {isTerminalNegative ? (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <XCircle size={18} className="mt-0.5 shrink-0 text-red-600" />
              <div>
                <p className="font-bold">
                  Booking {formatStatusLabel(rawStatus)}
                </p>
                {booking.cancellationReason && (
                  <p className="mt-1 text-xs text-red-700">
                    Reason: {booking.cancellationReason}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {STATUS_STEPS.map((step, index) => {
                const StepIcon = step.icon;
                const isDone = currentStepIndex >= index;
                const isCurrent = currentStepIndex === index;

                return (
                  <div
                    key={step.key}
                    className={`flex flex-col items-center rounded-xl border p-3.5 text-center transition ${
                      isCurrent
                        ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-500/20"
                        : isDone
                          ? "border-emerald-200 bg-emerald-50/50"
                          : "border-slate-200 bg-slate-50 opacity-60"
                    }`}
                  >
                    <div
                      className={`grid h-9 w-9 place-items-center rounded-full ${
                        isCurrent
                          ? "bg-brand-600 text-white"
                          : isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      <StepIcon size={16} />
                    </div>
                    <span className="mt-2 text-xs font-bold text-ink-900">
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Main Details Grid */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Schedule & Location */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-base font-bold text-ink-900">
              Booking Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                <CalendarDays
                  size={18}
                  className="mt-0.5 shrink-0 text-brand-600"
                />
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Scheduled Date
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink-900">
                    {formattedDate}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                <Clock3 size={18} className="mt-0.5 shrink-0 text-brand-600" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Time Slot
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink-900">
                    {booking.scheduledTime || booking.timeSlot || "Flexible"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 sm:col-span-2">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" />
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Service Address
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink-900">
                    {booking.address || "Address not specified"}
                  </p>
                </div>
              </div>
            </div>

            {booking.notes && (
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <FileText
                  size={18}
                  className="mt-0.5 shrink-0 text-slate-500"
                />
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Customer Instructions
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{booking.notes}</p>
                </div>
              </div>
            )}

            {/* Status Timeline History */}
            {Array.isArray(booking.statusHistory) &&
              booking.statusHistory.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Activity Log
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {booking.statusHistory.map((entry, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <span className="font-bold text-ink-900">
                            {formatStatusLabel(entry.status)}
                          </span>
                          {entry.note && (
                            <span className="ml-2 text-slate-500">
                              — {entry.note}
                            </span>
                          )}
                        </div>
                        {entry.timestamp && (
                          <span className="text-slate-400">
                            {new Date(entry.timestamp).toLocaleString("en-US", {
                              month: "short",
                              day: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>

          {/* Right Column: Provider & Payment Summary */}
          <div className="space-y-6">
            {/* Provider Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-ink-900">
                Service Provider
              </h2>

              <div className="mt-4 flex items-center gap-3.5">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-base font-extrabold text-brand-700">
                  {(provider.name || "P").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-ink-900">
                    {provider.name || "Assigned Provider"}
                  </p>
                  <p className="text-xs font-medium text-emerald-600">
                    Verified Professional
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                {provider.phone && (
                  <p className="flex items-center gap-2">
                    <Phone size={14} className="text-brand-600" />
                    {provider.phone}
                  </p>
                )}
                {provider.email && (
                  <p className="flex items-center gap-2">
                    <Mail size={14} className="text-brand-600" />
                    {provider.email}
                  </p>
                )}
                {!provider.phone && !provider.email && (
                  <p className="flex items-center gap-2 text-slate-400">
                    <User size={14} />
                    Contact via in-app chat
                  </p>
                )}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink-900">
                <Wallet size={18} className="text-brand-600" />
                Payment Summary
              </h2>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Service Charge</span>
                  <span className="font-semibold text-ink-900">
                    Rs. {amount.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Payment Method</span>
                  <span className="font-semibold text-ink-900">
                    {booking.paymentMethod || "Cash on Completion"}
                  </span>
                </div>

                <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-ink-900">
                  <span>Total</span>
                  <span className="text-brand-700">
                    Rs. {amount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </CustomerLayout>
  );
};

export default CustomerBookingDetails;
