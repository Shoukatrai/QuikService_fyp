
import {
  Star,
  Flag,
  UserRound,
  CalendarDays,
  CheckCircle2,
  Eye,
} from "lucide-react";

const FlaggedReviewCard = ({
  review,
  onReview,
  onResolve,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-md">

      <div className="flex items-start justify-between gap-3">

        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-red-600">
            <Flag size={20} />
          </div>

          <div>
            <h3 className="font-bold text-ink-900">
              {review.provider}
            </h3>
            <p className="text-xs text-slate-500">
              Booking #{review.bookingId}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 ring-1 ring-inset ring-red-600/20">
          AI Flagged
        </span>

      </div>

      {/* Rating */}
      <div className="mt-4 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            fill={star <= review.rating ? "#f59e0b" : "none"}
            className={star <= review.rating ? "text-accent-500" : "text-slate-300"}
          />
        ))}

        <span className="ml-2 text-xs font-bold text-slate-600">
          {review.rating}/5
        </span>
      </div>

      {/* Review */}
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        "{review.comment}"
      </p>

      {/* AI Reason */}
      <div className="mt-4 rounded-xl border border-red-100 bg-red-50/70 p-4">
        <div className="flex items-center gap-2">
          <Flag size={16} className="text-red-600" />
          <span className="text-xs font-bold text-red-700">
            AI Moderation Reason
          </span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-red-700">
          {review.aiReason}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">

        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <CalendarDays size={14} />
          {review.date}
        </span>

        <div className="flex gap-2">

          <button
            onClick={() => onReview?.(review)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <Eye size={15} />
            Inspect
          </button>

          <button
            onClick={() => onResolve?.(review)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700"
          >
            <CheckCircle2 size={15} />
            Resolve
          </button>

        </div>
      </div>

    </div>
  );
};

export default FlaggedReviewCard;
