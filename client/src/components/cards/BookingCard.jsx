import React from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  UserCheck,
  MessageSquare,
  Star,
  ArrowUpRight,
  XCircle,
} from "lucide-react";

function formatStatusLabel(status) {
  return String(status || "pending")
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getStatusBadgeClass(status) {
  const s = String(status || "pending").toLowerCase();

  if (s === "completed") {
    return "bg-emerald-500/15 text-emerald-600 border border-emerald-500/25 dark:text-emerald-300";
  }

  if (s === "cancelled" || s === "rejected") {
    return "bg-rose-500/15 text-rose-600 border border-rose-500/25 dark:text-rose-300";
  }

  if (s === "in_progress" || s === "on_the_way" || s === "accepted") {
    return "bg-sky-500/15 text-sky-600 border border-sky-500/25 dark:text-sky-300";
  }

  return "bg-amber-500/15 text-amber-700 border border-amber-500/25 dark:text-amber-300";
}

const BookingCard = ({
  booking,
  onChat,
  onReview,
  onCancel,
  isCancelling = false,
  compact = false,
}) => {
  if (!booking) return console.log("booking not found!") ;
  console.log("booking fro card", booking);
  const bookingId = String(booking._id || booking.id || "");
  const rawStatus = String(booking.status || "pending").toLowerCase();
  const isCompleted = rawStatus === "completed";
  const canCancel = ["pending", "accepted"].includes(rawStatus);
  const hasReviewed = Boolean(booking.isReviewed || booking.reviewId);

  const serviceObj =
    typeof booking.serviceId === "object" && booking.serviceId !== null
      ? booking.serviceId
      : {};
  const providerObj =
    typeof booking.providerId === "object" && booking.providerId !== null
      ? booking.providerId
      : {};

  const serviceTitle =
    serviceObj.title || booking.serviceTitle || "Home Service";
  const category = serviceObj.category || booking.category || "General Service";
  const providerName =
    providerObj.name || booking.providerName || "Awaiting Provider";
  const providerId = providerObj._id || booking.providerId || "";

  const amount = Number(
    booking.totalAmount ?? booking.price ?? serviceObj.price ?? 0,
  );

  const scheduledDate =
    booking.scheduledDate || booking.date || booking.createdAt;
  const formattedDate = scheduledDate
    ? new Date(scheduledDate).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "Flexible";

  const timeSlot = booking.scheduledTime || booking.timeSlot || "Flexible";
  const bookingCode =
    booking.bookingCode || `QS-${bookingId.slice(-4).toUpperCase()}`;

  return (
    <article className="group rounded-2xl border border-line bg-surface p-4 shadow-sm transition-all hover:border-brand-500/45 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40 sm:p-5">
      {/* Top Row: Title, Category, Status & Price */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-surface-alt px-2.5 py-1 text-[11px] font-bold tracking-wide text-muted">
              {bookingCode}
            </span>

            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getStatusBadgeClass(
                rawStatus,
              )}`}
            >
              {formatStatusLabel(rawStatus)}
            </span>

            <span className="text-xs font-medium text-muted">• {category}</span>
          </div>

          <Link
            to={`/customer/bookings/${bookingId}`}
            className="mt-2 block truncate text-base font-extrabold text-ink transition group-hover:text-brand-500 sm:text-lg"
          >
            {serviceTitle}
          </Link>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <UserCheck size={14} className="shrink-0 text-brand-500" />
            <span>
              Provider:{" "}
              <strong className="font-semibold text-ink">{providerName}</strong>
            </span>
          </p>
        </div>

        {/* Amount */}
        <div className="flex items-baseline justify-between border-t border-line pt-2.5 sm:block sm:border-0 sm:pt-0 sm:text-right">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted sm:block">
            Total
          </span>
          <span className="text-base font-extrabold text-brand-600 dark:text-brand-400 sm:text-lg">
            Rs. {amount.toLocaleString("en-PK")}
          </span>
        </div>
      </div>

      {/* Middle Meta Info */}
      <div
        className={`mt-4 grid gap-2.5 rounded-xl border border-line bg-surface-alt p-3 text-xs ${
          compact ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-3"
        }`}
      >
        <div className="flex items-center gap-2 text-ink">
          <CalendarDays size={15} className="shrink-0 text-brand-500" />
          <span className="truncate font-semibold">{formattedDate}</span>
        </div>

        <div className="flex items-center gap-2 text-ink">
          <Clock3 size={15} className="shrink-0 text-brand-500" />
          <span className="truncate font-semibold">{timeSlot}</span>
        </div>

        {!compact && (
          <div className="flex items-center gap-2 text-muted">
            <MapPin size={15} className="shrink-0 text-brand-500" />
            <span className="truncate">
              {booking.address || "Address not specified"}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-line pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Review Action (Only when Completed) */}
          {isCompleted && !hasReviewed && onReview && (
            <button
              type="button"
              onClick={() => onReview(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-amber-600 cursor-pointer"
            >
              <Star size={14} className="fill-current" />
              Write a Review
            </button>
          )}

          {isCompleted && hasReviewed && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              Reviewed
            </span>
          )}

          {/* Chat Button (When Provider Assigned) */}
          {providerId && onChat && (
            <button
              type="button"
              onClick={() => onChat(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-brand-500/30 bg-brand-500/15 px-3.5 py-2 text-xs font-bold text-brand-600 transition hover:bg-brand-500 hover:text-white dark:text-brand-300 dark:hover:text-white cursor-pointer"
            >
              <MessageSquare size={14} />
              Chat
            </button>
          )}

          {/* Cancel Button (Only Pending / Accepted) */}
          {canCancel && onCancel && (
            <button
              type="button"
              disabled={isCancelling}
              onClick={() => onCancel(booking)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-400 cursor-pointer"
            >
              <XCircle size={14} />
              {isCancelling ? "Cancelling..." : "Cancel"}
            </button>
          )}
        </div>

        {/* View Details Link */}
        <Link
          to={`/customer/bookings/${bookingId}`}
          className="ml-auto inline-flex items-center gap-1 rounded-xl border border-line bg-surface-alt px-3.5 py-2 text-xs font-bold text-ink transition hover:border-brand-500 hover:bg-brand-500/15 hover:text-brand-600 dark:hover:text-brand-300"
        >
          View Details
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </article>
  );
};

export default BookingCard;
