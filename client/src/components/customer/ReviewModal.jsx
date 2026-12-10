import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { Star, X, Send } from "lucide-react";
import { toast } from "react-toastify";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const ReviewModal = ({
  isOpen,
  onClose,
  bookingId,
  serviceTitle = "Service",
  providerName = "Provider",
  onReviewSubmitted,
}) => {
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setRating(5);
    setHoveredRating(0);
    setComment("");
  }, [isOpen, bookingId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeRating = hoveredRating || rating;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookingId || isSubmitting) return;

    const token =
      Cookies.get("token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken");

    if (!token) {
      toast.error("Please sign in again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await axios.post(
        `${API_URL}/reviews`,
        {
          bookingId,
          rating,
          comment: comment.trim(),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      toast.success(res.data?.message || "Review submitted!");
      onReviewSubmitted?.(res.data?.review);
      onClose?.();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not submit your review.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-ink shadow-2xl shadow-navy-950/25 dark:shadow-navy-950/70"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-ink">
              Rate & Review Service
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {serviceTitle} ·{" "}
              <span className="font-semibold text-ink">{providerName}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface-alt text-muted transition hover:text-ink cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Star Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted">
              Your Rating
            </label>

            <div className="mt-2.5 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const filled = starValue <= activeRating;
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setRating(starValue)}
                    onMouseEnter={() => setHoveredRating(starValue)}
                    onMouseLeave={() => setHoveredRating(0)}
                    aria-label={`Rate ${starValue} out of 5 stars`}
                    className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-surface-alt transition hover:scale-105 hover:border-amber-500/50 cursor-pointer"
                  >
                    <Star
                      size={22}
                      className={
                        filled ? "fill-amber-400 text-amber-400" : "text-muted"
                      }
                    />
                  </button>
                );
              })}

              <span className="ml-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                {activeRating} / 5 — {RATING_LABELS[activeRating]}
              </span>
            </div>
          </div>

          {/* Comment Box */}
          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-bold uppercase tracking-wider text-muted"
            >
              Review Comment (Optional)
            </label>

            <textarea
              id="review-comment"
              rows={4}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with the service quality, punctuality, and professionalism..."
              className="mt-2 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
            />

            <div className="mt-1 flex justify-end text-[11px] text-muted">
              {comment.length} / 1000
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-xs font-semibold text-ink transition hover:bg-surface disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Send size={14} />
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
