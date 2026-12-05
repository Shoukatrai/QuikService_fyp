import { Link } from "react-router-dom";
import { CalendarDays, Clock3, MapPin, ArrowUpRight } from "lucide-react";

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
  console.log("BookingCard received booking:", booking);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-300 hover:border-brand-200 hover:shadow-md sm:p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        {/* Booking Information */}
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-brand-100 text-brand-600">
            {booking.icon && <booking.icon size={23} />}
          </div>

          <div>
            <h3 className="font-bold text-ink-900">{booking.service}</h3>

            <p className="mt-1 text-xs font-medium text-slate-400">
              {booking.id}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={14} />
                {booking.date}
              </span>

              <span className="flex items-center gap-1.5">
                <Clock3 size={14} />
                {booking.time}
              </span>

              <span className="flex items-center gap-1.5">
                <MapPin size={14} />
                {booking.address}
              </span>
            </div>
          </div>
        </div>

        {/* Status and Action */}
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${statusClass}`}
          >
            {booking.status}
          </span>

          <Link
            to={`/customer/bookings/${booking.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 transition hover:text-brand-500"
          >
            View Details
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
