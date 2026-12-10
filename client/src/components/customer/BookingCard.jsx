import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  ArrowUpRight,
  MessageCircle,
} from "lucide-react";

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Accepted: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "On the Way": "bg-violet-50 text-violet-700 ring-violet-600/20",
  "In Progress": "bg-brand-50 text-brand-700 ring-brand-600/20",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Cancelled: "bg-red-50 text-red-700 ring-red-600/20",
};

const BookingCard = ({ booking }) => {
  const statusClass =
    statusStyles[booking.status] ||
    "bg-slate-100 text-slate-600 ring-slate-500/20";

  const bookingId = booking._id || booking.id;

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition-all duration-300 hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40 sm:p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {/* Booking Information */}
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
            {booking.icon && <booking.icon size={23} />}
          </div>

          <div>
            <h3 className="font-bold text-ink">{booking.service}</h3>

            <p className="mt-1 text-xs font-medium text-muted">
              {booking.bookingCode || bookingId}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} className="text-brand-500" />
                {booking.date}
              </span>

              <span className="flex items-center gap-1.5">
                <Clock3 size={14} className="text-brand-500" />
                {booking.time}
              </span>

              <span className="flex items-center gap-1.5">
                <MapPin size={14} className="text-brand-500" />
                {booking.address}
              </span>
            </div>
          </div>
        </div>

        {/* Status and Actions */}
        <div className="flex flex-col gap-3 sm:items-end">
          <span
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${statusClass}`}
          >
            {booking.status}
          </span>

          <div className="flex flex-wrap items-center gap-3">
            {/* Message Provider */}
            <Link
              to={`/customer/messages?bookingId=${bookingId}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500/15 px-3 py-2 text-xs font-bold text-brand-600 transition hover:bg-brand-500/25 dark:text-brand-300"
            >
              <MessageCircle size={15} />
              Message Provider
            </Link>

            {/* View Details */}
            <Link
              to={`/customer/bookings/${bookingId}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-500 transition hover:text-brand-400"
            >
              View Details
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
