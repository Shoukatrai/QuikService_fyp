import { Star, Flag, CalendarDays, CheckCircle2, Eye } from "lucide-react";

const FlaggedReviewCard = ({ review, onReview, onResolve }) => {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <Flag size={20} />
          </div>

          <div>
            <h3 className="font-bold text-ink">{review.provider}</h3>
            <p className="text-xs text-muted">Booking #{review.bookingId}</p>
          </div>
        </div>

        <span className="rounded-full bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-600 ring-1 ring-inset ring-rose-500/30 dark:text-rose-400">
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
            className={
              star <= review.rating ? "text-amber-500" : "text-muted/40"
            }
          />
        ))}

        <span className="ml-2 text-xs font-bold text-muted">
          {review.rating}/5
        </span>
      </div>

      {/* Review */}
      <p className="mt-3 text-sm leading-relaxed text-ink/90">
        "{review.comment}"
      </p>

      {/* AI Reason */}
      <div className="mt-4 rounded-xl border border-rose-500/25 bg-rose-500/10 p-4">
        <div className="flex items-center gap-2">
          <Flag size={16} className="text-rose-600 dark:text-rose-400" />
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
            AI Moderation Reason
          </span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-rose-700 dark:text-rose-300">
          {review.aiReason}
        </p>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="flex items-center gap-1.5 text-xs text-muted">
          <CalendarDays size={14} />
          {review.date}
        </span>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onReview?.(review)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3 py-2 text-xs font-bold text-ink transition hover:border-brand-500 hover:text-brand-500 cursor-pointer"
          >
            <Eye size={15} />
            Inspect
          </button>

          <button
            type="button"
            onClick={() => onResolve?.(review)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-3 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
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
