import {
  UserRound,
  CalendarDays,
  Clock3,
  MapPin,
  Check,
  X,
  Eye,
} from "lucide-react";

const BookingRequestCard = ({ booking, onAccept, onReject, onView }) => {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
            <UserRound size={23} />
          </div>

          <div>
            <h3 className="font-bold text-ink">{booking.customer}</h3>

            <p className="mt-1 text-xs text-muted">Booking #{booking.id}</p>
          </div>
        </div>

        <span className="rounded-full bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-600 ring-1 ring-inset ring-amber-500/30 dark:text-amber-400">
          Pending
        </span>
      </div>

      <div className="my-5 space-y-3 border-y border-line py-4">
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-muted">Service</span>
          <span className="font-semibold text-ink">{booking.service}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-muted">
            <CalendarDays size={15} className="text-brand-500" />
            Date
          </span>

          <span className="font-semibold text-ink">{booking.date}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-muted">
            <Clock3 size={15} className="text-brand-500" />
            Time
          </span>

          <span className="font-semibold text-ink">{booking.time}</span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-muted">
            <MapPin size={15} className="text-brand-500" />
            Location
          </span>

          <span className="text-right font-semibold text-ink">
            {booking.location}
          </span>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-muted">
          Estimated Amount
        </span>

        <span className="text-lg font-extrabold text-ink">
          Rs. {booking.amount.toLocaleString("en-PK")}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onView?.(booking)}
        className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-alt py-2.5 text-sm font-bold text-ink transition hover:border-brand-500 hover:text-brand-500 cursor-pointer"
      >
        <Eye size={17} />
        View Details
      </button>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => onReject?.(booking)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-400 cursor-pointer"
        >
          <X size={17} />
          Reject
        </button>

        <button
          type="button"
          onClick={() => onAccept?.(booking)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 px-3 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
        >
          <Check size={17} />
          Accept
        </button>
      </div>
    </div>
  );
};

export default BookingRequestCard;
