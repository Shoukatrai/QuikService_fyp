import React, { useEffect, useState, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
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
  MessageCircle,
  Star,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";
import MessageSidebar from "../../components/MessageSidebar";
import ReviewModal from "../../components/customer/ReviewModal";
import { toast } from "react-toastify";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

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

// Semantic tokens only — zero hardcoded colors
function getStatusBadgeClass(status) {
  const s = String(status || "pending").toLowerCase();

  if (s === "completed") {
    return "bg-success-bg text-success-ink border border-success-ink/20";
  }

  if (s === "cancelled" || s === "rejected") {
    return "bg-danger-bg text-danger-ink border border-danger-ink/20";
  }

  if (s === "in_progress" || s === "on_the_way" || s === "accepted") {
    return "bg-info-bg text-info-ink border border-info-ink/20";
  }

  return "bg-warning-bg text-warning-ink border border-warning-ink/20";
}

const CustomerBookingDetails = ({ socket = null, currentUser = null }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  // Review state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [existingReview, setExistingReview] = useState(null);

  // Chat sidebar state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeBookingId, setActiveBookingId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);

  const getAuthHeaders = () => {
    const token = Cookies.get("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  // Fetch Booking Details
  const fetchBookingDetails = useCallback(async () => {
    const token = Cookies.get("token");

    if (!token || !id) {
      setIsLoading(false);
      if (!token) toast.error("Please sign in again.");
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

  // Fetch existing review for this booking if already submitted
  const fetchExistingReview = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token || !id) return;

    try {
      const res = await axios.get(`${API_URL}/reviews/booking/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.review) {
        setExistingReview(res.data.review);
      }
    } catch {
      // Ignore if not found yet
    }
  }, [id]);

  useEffect(() => {
    fetchBookingDetails();
    fetchExistingReview();
  }, [fetchBookingDetails, fetchExistingReview]);

  // Real-time Socket.IO Status & Chat Listeners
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

        toast(
          `Booking status updated to ${formatStatusLabel(payload.status)}.`,
        );
      }
    };

    const handleIncomingMessage = (msg) => {
      if (String(msg?.bookingId) === String(activeBookingId)) {
        setMessages((prev) => [...prev, msg]);
      } else if (msg?.bookingId) {
        setConversations((prev) =>
          prev.map((c) =>
            String(c.bookingId) === String(msg.bookingId)
              ? { ...c, unreadCount: (c.unreadCount || 0) + 1 }
              : c,
          ),
        );
      }
    };

    socket.on("booking:statusUpdated", handleStatusUpdated);
    socket.on("chat:receive", handleIncomingMessage);

    return () => {
      socket.off("booking:statusUpdated", handleStatusUpdated);
      socket.off("chat:receive", handleIncomingMessage);
    };
  }, [socket, id, activeBookingId]);

  // Open Chat with Provider
  const handleChatWithProvider = async () => {
    if (!booking?._id) {
      toast.error("Booking details not found");
      return;
    }

    const providerObj =
      typeof booking.providerId === "object" ? booking.providerId : null;
    const providerId = providerObj?._id || booking.providerId;

    if (!providerId) {
      toast("Chat unlocks once a service provider accepts your booking.", {
        icon: "💬",
      });
      return;
    }

    try {
      setActiveBookingId(booking._id);
      setIsChatOpen(true);

      setConversations((prev) => {
        const exists = prev.some(
          (c) => String(c.bookingId) === String(booking._id),
        );
        const item = {
          bookingId: booking._id,
          participantName: providerObj?.name || "Assigned Provider",
          serviceName:
            booking.serviceId?.title || booking.serviceTitle || "Home Service",
          status: formatStatusLabel(booking.status),
          isVerifiedProvider: Boolean(providerObj?.providerDetails?.isVerified),
          unreadCount: 0,
        };
        if (exists) {
          return prev.map((c) =>
            String(c.bookingId) === String(booking._id) ? item : c,
          );
        }
        return [item, ...prev];
      });

      socket?.emit("chat:join", { bookingId: booking._id });

      const { data } = await axios.get(
        `${API_URL}/bookings/${booking._id}/messages`,
        { headers: getAuthHeaders() },
      );
      setMessages(data.messages || []);
    } catch {
      toast.error("Could not load chat messages");
    }
  };

  // Send Message from Sidebar
  const handleSendMessage = async ({ bookingId: targetBookingId, text }) => {
    const res = await axios.post(
      `${API_URL}/bookings/${targetBookingId}/messages`,
      { text },
      { headers: getAuthHeaders() },
    );
    const savedMsg = res.data?.message || {
      _id: Date.now().toString(),
      bookingId: targetBookingId,
      senderId: currentUser?._id || "me",
      text,
      timeLabel: "Just now",
    };

    setMessages((prev) => [...prev, savedMsg]);
    socket?.emit("chat:send", {
      bookingId: targetBookingId,
      message: savedMsg,
    });
  };

  // Cancel Booking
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

      toast.success("Booking cancelled.");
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
        <div className="rounded-2xl border border-line bg-surface p-12 text-center text-sm text-ink-muted">
          Loading booking details...
        </div>
      </CustomerLayout>
    );
  }

  if (!booking) {
    return (
      <CustomerLayout>
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center transition-colors">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
            <AlertCircle size={24} />
          </div>
          <h2 className="mt-3 text-lg font-bold text-ink">Booking not found</h2>
          <p className="mt-1 text-sm text-muted">
            The booking may have been removed or you do not have access to it.
          </p>
          <button
            type="button"
            onClick={() => navigate("/customer/bookings")}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
          >
            <ArrowLeft size={15} />
            Back to My Bookings
          </button>
        </div>
      </CustomerLayout>
    );
  }

  const rawStatus = String(booking.status || "pending").toLowerCase();
  const isCompleted = rawStatus === "completed";
  const hasReviewed = Boolean(existingReview || booking.isReviewed);
  const isTerminalNegative =
    rawStatus === "cancelled" || rawStatus === "rejected";
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === rawStatus);

  const serviceTitle =
    booking.serviceId?.title || booking.serviceTitle || "Home Service";
  const mainCategory =
    booking.serviceId?.category || booking.category || "General";
  const subCategory =
    booking.serviceId?.subCategory || booking.subCategory || "";

  const provider =
    typeof booking.providerId === "object" && booking.providerId !== null
      ? booking.providerId
      : {};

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
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/customer/bookings"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
            >
              <ArrowLeft size={14} />
              Back to My Bookings
            </Link>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                {serviceTitle}
              </h1>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusBadgeClass(
                  rawStatus,
                )}`}
              >
                {formatStatusLabel(rawStatus)}
              </span>
            </div>

            <p className="mt-1 text-xs font-medium text-muted">
              Booking ID:{" "}
              <span className="font-bold text-ink">{bookingCode}</span> ·{" "}
              {mainCategory}
              {subCategory ? ` • ${subCategory}` : ""}
            </p>
          </div>

          {/* Header Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {isCompleted && !hasReviewed && (
              <button
                type="button"
                onClick={() => setIsReviewOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 cursor-pointer"
              >
                <Star size={15} className="fill-current" />
                Write a Review
              </button>
            )}

            {isCompleted && hasReviewed && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-700 dark:text-amber-300">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                {existingReview?.rating
                  ? `${existingReview.rating}.0 Reviewed`
                  : "Reviewed"}
              </span>
            )}

            <button
              type="button"
              onClick={handleChatWithProvider}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
            >
              <MessageSquare size={15} />
              Chat with Provider
            </button>

            {canCancel && (
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleCancelBooking}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-rose-400 cursor-pointer"
              >
                <XCircle size={15} />
                {isCancelling ? "Cancelling..." : "Cancel Booking"}
              </button>
            )}
          </div>
        </section>

        {/* Service Progress */}
        <section className="rounded-2xl border border-line bg-surface p-6 transition-colors">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted">
            Service Progress
          </h2>

          {isTerminalNegative ? (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300">
              <XCircle
                size={18}
                className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
              />
              <div>
                <p className="font-bold">
                  Booking {formatStatusLabel(rawStatus)}
                </p>
                {booking.cancellationReason && (
                  <p className="mt-1 text-xs opacity-90">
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
                        ? "border-brand-500 bg-brand-500/15 ring-2 ring-brand-500/25"
                        : isDone
                          ? "border-emerald-500/30 bg-emerald-500/10"
                          : "border-line bg-surface-alt opacity-65"
                    }`}
                  >
                    <div
                      className={`grid h-9 w-9 place-items-center rounded-full ${
                        isCurrent
                          ? "bg-brand-500 text-white shadow-sm shadow-brand-600/25"
                          : isDone
                            ? "bg-emerald-500 text-white"
                            : "border border-line bg-surface text-muted"
                      }`}
                    >
                      <StepIcon size={16} />
                    </div>

                    <span className="mt-2 text-xs font-bold text-ink">
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Main Details */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Booking Information */}
          <div className="space-y-4 rounded-2xl border border-line bg-surface p-6 transition-colors lg:col-span-2">
            <h2 className="text-base font-bold text-ink">
              Booking Information
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-line bg-surface-alt p-4">
                <CalendarDays
                  size={18}
                  className="mt-0.5 shrink-0 text-brand-500"
                />
                <div>
                  <p className="text-xs font-semibold text-muted">
                    Scheduled Date
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink">
                    {formattedDate}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-line bg-surface-alt p-4">
                <Clock3 size={18} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <p className="text-xs font-semibold text-muted">Time Slot</p>
                  <p className="mt-0.5 text-sm font-bold text-ink">
                    {booking.scheduledTime || booking.timeSlot || "Flexible"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-line bg-surface-alt p-4 sm:col-span-2">
                <MapPin size={18} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <p className="text-xs font-semibold text-muted">
                    Service Address
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-ink">
                    {booking.address || "Address not specified"}
                  </p>
                </div>
              </div>
            </div>

            {booking.notes && (
              <div className="flex items-start gap-3 rounded-xl border border-line bg-surface-alt p-4">
                <FileText size={18} className="mt-0.5 shrink-0 text-muted" />
                <div>
                  <p className="text-xs font-semibold text-muted">
                    Customer Instructions
                  </p>
                  <p className="mt-1 text-sm text-ink">{booking.notes}</p>
                </div>
              </div>
            )}

            {Array.isArray(booking.statusHistory) &&
              booking.statusHistory.length > 0 && (
                <div className="border-t border-line pt-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                    Activity Log
                  </h3>

                  <ul className="mt-3 space-y-2.5">
                    {booking.statusHistory.map((entry, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <span className="font-bold text-ink">
                            {formatStatusLabel(entry.status)}
                          </span>
                          {entry.note && (
                            <span className="ml-2 text-muted">
                              — {entry.note}
                            </span>
                          )}
                        </div>

                        {entry.timestamp && (
                          <span className="shrink-0 text-muted">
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

          {/* Right Column */}
          <div className="space-y-6">
            {/* Provider Card */}
            <div className="rounded-2xl border border-line bg-surface p-6 transition-colors">
              <h2 className="text-base font-bold text-ink">Service Provider</h2>

              <div className="mt-4 flex items-center gap-3.5">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-base font-extrabold text-brand-600 dark:text-brand-300">
                  {(provider.name || "P").charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">
                    {provider.name || "Assigned Provider"}
                  </p>
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    Verified Professional
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-line pt-4 text-xs text-muted">
                {provider.phone && (
                  <p className="flex items-center gap-2">
                    <Phone size={14} className="text-brand-500" />
                    {provider.phone}
                  </p>
                )}

                {provider.email && (
                  <p className="flex items-center gap-2">
                    <Mail size={14} className="text-brand-500" />
                    {provider.email}
                  </p>
                )}

                {!provider.phone && !provider.email && (
                  <p className="flex items-center gap-2 text-muted">
                    <User size={14} />
                    Contact via in-app chat
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleChatWithProvider}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-500/30 bg-brand-500/15 py-3 text-sm font-bold text-brand-600 transition hover:bg-brand-500 hover:text-white dark:text-brand-300 dark:hover:text-white cursor-pointer"
              >
                <MessageCircle size={17} />
                Message with Provider
              </button>

              {isCompleted && !hasReviewed && (
                <button
                  type="button"
                  onClick={() => setIsReviewOpen(true)}
                  className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 cursor-pointer"
                >
                  <Star size={17} className="fill-current" />
                  Write a Review
                </button>
              )}

              {existingReview && (
                <div className="mt-4 rounded-xl border border-line bg-surface-alt p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink">Your Review</span>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                      <Star
                        size={13}
                        className="fill-amber-400 text-amber-400"
                      />
                      {existingReview.rating} / 5
                    </span>
                  </div>
                  {existingReview.comment && (
                    <p className="mt-1.5 text-muted">
                      {existingReview.comment}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Payment Summary */}
            <div className="rounded-2xl border border-line bg-surface p-6 transition-colors">
              <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                <Wallet size={18} className="text-brand-500" />
                Payment Summary
              </h2>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Service Charge</span>
                  <span className="font-semibold text-ink">
                    Rs. {amount.toLocaleString("en-PK")}
                  </span>
                </div>

                <div className="flex justify-between text-muted">
                  <span>Payment Method</span>
                  <span className="font-semibold text-ink">
                    {booking.paymentMethod || "Cash on Completion"}
                  </span>
                </div>

                <div className="flex justify-between border-t border-line pt-3 text-base font-extrabold text-ink">
                  <span>Total</span>
                  <span className="text-brand-600 dark:text-brand-400">
                    Rs. {amount.toLocaleString("en-PK")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <ReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        bookingId={booking._id || id}
        serviceTitle={serviceTitle}
        providerName={provider.name || "Assigned Provider"}
        onReviewSubmitted={(createdReview) => {
          setExistingReview(createdReview || { rating: 5 });
          setBooking((prev) => (prev ? { ...prev, isReviewed: true } : prev));
        }}
      />

      <MessageSidebar
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        conversations={conversations}
        activeBookingId={activeBookingId}
        onSelectConversation={(bookingId) => setActiveBookingId(bookingId)}
        messages={messages}
        currentUserId={currentUser?._id}
        onSendMessage={handleSendMessage}
      />
    </CustomerLayout>
  );
};

export default CustomerBookingDetails;
