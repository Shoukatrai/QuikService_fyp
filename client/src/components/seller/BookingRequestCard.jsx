
import {
  UserRound,
  CalendarDays,
  Clock3,
  MapPin,
  Check,
  X,
  Eye,
} from "lucide-react";

const BookingRequestCard = ({
  booking,
  onAccept,
  onReject,
  onView,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-md">

      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <UserRound size={23} />
          </div>

          <div>
            <h3 className="font-bold text-ink-900">
              {booking.customer}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Booking #{booking.id}
            </p>
          </div>

        </div>

        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
          Pending
        </span>

      </div>

      <div className="my-5 space-y-3 border-y border-slate-100 py-4">

        <div className="flex justify-between gap-3 text-sm">
          <span className="text-slate-500">Service</span>
          <span className="font-semibold text-ink-900">
            {booking.service}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <CalendarDays size={15} />
            Date
          </span>

          <span className="font-semibold text-ink-900">
            {booking.date}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <Clock3 size={15} />
            Time
          </span>

          <span className="font-semibold text-ink-900">
            {booking.time}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <MapPin size={15} />
            Location
          </span>

          <span className="text-right font-semibold text-ink-900">
            {booking.location}
          </span>
        </div>

      </div>

      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-500">
          Estimated Amount
        </span>

        <span className="text-lg font-extrabold text-ink-900">
          Rs. {booking.amount.toLocaleString("en-PK")}
        </span>
      </div>

      <button
        onClick={() => onView?.(booking)}
        className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
      >
        <Eye size={17} />
        View Details
      </button>

      <div className="flex gap-3">

        <button
          onClick={() => onReject?.(booking)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
        >
          <X size={17} />
          Reject
        </button>

        <button
          onClick={() => onAccept?.(booking)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700"
        >
          <Check size={17} />
          Accept
        </button>

      </div>

    </div>
  );
};

export default BookingRequestCard;
