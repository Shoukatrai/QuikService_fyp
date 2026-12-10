import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Star,
  Search,
  ArrowLeft,
  MessageSquareReply,
  User,
  Layers,
  Calendar,
  X,
  Send,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function getAuthToken() {
  return (
    Cookies.get("token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

function normalizeReview(item, idx = 0) {
  const customer = item.customer || item.customerId || {};
  const service = item.service || item.serviceId || {};
  const ratingValue = Math.min(
    5,
    Math.max(1, Number(item.rating ?? item.stars ?? 5) || 5),
  );
  const rawDate = item.createdAt || item.date || null;

  return {
    id: item._id || item.id || `REV-${idx + 1}`,
    bookingCode:
      item.bookingCode ||
      (item.bookingId
        ? `BK-${item.bookingId.toString().slice(-6).toUpperCase()}`
        : `BK-${100 + idx}`),
    customerName: item.customerName || customer.name || "Customer",
    serviceTitle:
      item.serviceTitle || service.title || service.name || "Service",
    category: item.category || service.category || "General",
    rating: ratingValue,
    comment: item.comment || item.review || item.feedback || "",
    reply: item.reply || item.providerReply || "",
    dateLabel: rawDate
      ? new Date(rawDate).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : "Recent",
  };
}

function RatingStars({ rating, size = 15 }) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((starNum) => {
        const filled = starNum <= rating;
        return (
          <Star
            key={starNum}
            size={size}
            className={
              filled ? "fill-amber-400 text-amber-400" : "text-muted/35"
            }
          />
        );
      })}
    </div>
  );
}

const ProviderReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [summaryFromApi, setSummaryFromApi] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all"); // all | 5 | 4 | low

  // Reply modal state
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyError, setReplyError] = useState("");
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const fetchReviews = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setReviews([]);
      setSummaryFromApi(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/reviews/provider`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const list =
        res.data?.reviews ||
        res.data?.items ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);

      if (res.data?.summary) {
        setSummaryFromApi(res.data.summary);
      } else {
        setSummaryFromApi(null);
      }

      if (Array.isArray(list)) {
        setReviews(list.map((item, idx) => normalizeReview(item, idx)));
      } else {
        setReviews([]);
      }
    } catch (err) {
      console.error("Error fetching provider reviews:", err);
      setReviews([]);
      setSummaryFromApi(null);
      toast.error(
        err.response?.data?.message || "Failed to load reviews from server.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const openReplyModal = (review) => {
    setReplyTarget(review);
    setReplyText(review.reply || "");
    setReplyError("");
  };

  const closeReplyModal = () => {
    if (isSubmittingReply) return;
    setReplyTarget(null);
    setReplyText("");
    setReplyError("");
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyTarget) return;

    const trimmed = replyText.trim();
    if (!trimmed) {
      setReplyError("Please write a reply before submitting.");
      return;
    }

    const token = getAuthToken();
    if (!token) {
      toast.error("Please sign in again to reply to reviews.");
      return;
    }

    setIsSubmittingReply(true);
    setReplyError("");

    const endpoint = `${API_URL}/reviews/provider/${replyTarget.id}/reply`;
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      try {
        await axios.post(endpoint, { reply: trimmed }, config);
      } catch (postErr) {
        if (
          postErr.response?.status === 404 ||
          postErr.response?.status === 405
        ) {
          await axios.patch(endpoint, { reply: trimmed }, config);
        } else {
          throw postErr;
        }
      }

      setReviews((prev) =>
        prev.map((rev) =>
          rev.id === replyTarget.id ? { ...rev, reply: trimmed } : rev,
        ),
      );

      toast.success("Reply saved!");
      setReplyTarget(null);
      setReplyText("");
    } catch (err) {
      const msg =
        err.response?.data?.message || "Failed to submit reply. Try again.";
      setReplyError(msg);
      toast.error(msg);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const totalReviews =
    typeof summaryFromApi?.totalReviews === "number"
      ? summaryFromApi.totalReviews
      : reviews.length;

  const avgRating =
    typeof summaryFromApi?.averageRating === "number"
      ? summaryFromApi.averageRating.toFixed(1)
      : reviews.length > 0
        ? (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        : "0.0";

  const fiveStarCount = reviews.filter((r) => r.rating === 5).length;
  const repliedCount = reviews.filter((r) => Boolean(r.reply)).length;
  const responseRate =
    reviews.length > 0 ? Math.round((repliedCount / reviews.length) * 100) : 0;

  const filteredReviews = reviews.filter((rev) => {
    const matchesRating =
      ratingFilter === "all" ||
      (ratingFilter === "5" && rev.rating === 5) ||
      (ratingFilter === "4" && rev.rating === 4) ||
      (ratingFilter === "low" && rev.rating <= 3);

    if (!matchesRating) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    return (
      rev.customerName.toLowerCase().includes(q) ||
      rev.serviceTitle.toLowerCase().includes(q) ||
      rev.category.toLowerCase().includes(q) ||
      rev.comment.toLowerCase().includes(q) ||
      rev.bookingCode.toLowerCase().includes(q)
    );
  });

  return (
    <SellerLayout>
      <div className="space-y-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Section */}
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <Link
                to="/seller/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
              >
                <ArrowLeft size={14} />
                Back to Provider Dashboard
              </Link>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
                <Star size={16} />
                CUSTOMER FEEDBACK
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                My Reviews
              </h1>

              <p className="mt-1.5 text-sm text-muted">
                View ratings and feedback from customers and respond to build
                trust.
              </p>
            </div>

            <Link
              to="/provider/earnings"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600"
            >
              View Earnings
            </Link>
          </section>

          {/* Rating Summary Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  Average Rating
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Star size={18} />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <p className="text-2xl font-extrabold text-ink">{avgRating}</p>
                <span className="text-xs font-semibold text-muted">/ 5.0</span>
              </div>
              <p className="mt-1 text-xs text-muted">Overall customer rating</p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  Total Reviews
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
                  <User size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {totalReviews}
              </p>
              <p className="mt-1 text-xs text-muted">Verified job feedback</p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  5-Star Reviews
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <Star size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {fiveStarCount}
              </p>
              <p className="mt-1 text-xs text-muted">
                Top-rated service completions
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  Response Rate
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300">
                  <MessageSquareReply size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {responseRate}%
              </p>
              <p className="mt-1 text-xs text-muted">
                {repliedCount} of {reviews.length} replied
              </p>
            </div>
          </section>

          {/* Rating Filter Tabs & Search Bar */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors lg:flex-row lg:items-center lg:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: `All (${reviews.length})` },
                { key: "5", label: "5 Stars" },
                { key: "4", label: "4 Stars" },
                { key: "low", label: "3 Stars & Below" },
              ].map((tab) => {
                const active = ratingFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRatingFilter(tab.key)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-brand-500 text-white shadow-sm shadow-brand-600/20"
                        : "border border-line bg-surface-alt text-muted hover:border-brand-500/40 hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              {isLoading && (
                <span className="ml-2 text-xs font-medium text-muted">
                  Loading from database...
                </span>
              )}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer, service, comment..."
                className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
              />
            </div>
          </section>

          {/* Reviews List */}
          <section>
            {isLoading && reviews.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
                Loading reviews...
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                  <Star size={22} />
                </div>
                <h2 className="mt-3 text-base font-bold text-ink">
                  No reviews found
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {searchQuery || ratingFilter !== "all"
                    ? "Try clearing the search query or changing the rating filter."
                    : "Customer reviews on completed bookings will appear here."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {filteredReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-sm font-extrabold text-brand-600 dark:text-brand-300">
                            {rev.customerName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-ink">
                              {rev.customerName}
                            </h3>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                              <span className="font-semibold text-brand-600 dark:text-brand-300">
                                {rev.bookingCode}
                              </span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <Calendar size={12} />
                                {rev.dateLabel}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <RatingStars rating={rev.rating} />
                          <span className="text-xs font-bold text-ink">
                            {rev.rating}.0 / 5.0
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-ink/90">
                        <Layers size={13} className="text-brand-500" />
                        <span>{rev.serviceTitle}</span>
                        <span className="text-muted">({rev.category})</span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-ink/90">
                        {rev.comment ||
                          "Customer left a rating without written comment."}
                      </p>

                      {rev.reply && (
                        <div className="mt-4 rounded-xl border border-brand-500/25 bg-brand-500/10 p-3.5 text-xs">
                          <p className="font-bold text-brand-600 dark:text-brand-300">
                            Your Response
                          </p>
                          <p className="mt-1 leading-relaxed text-ink/90">
                            {rev.reply}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                      <span className="text-xs font-medium text-muted">
                        ID: {rev.id}
                      </span>

                      <button
                        type="button"
                        onClick={() => openReplyModal(rev)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-alt px-3.5 py-2 text-xs font-bold text-ink transition hover:border-brand-500 hover:bg-brand-500 hover:text-white cursor-pointer"
                      >
                        <MessageSquareReply size={14} />
                        {rev.reply ? "Edit Reply" : "Reply"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Reply Modal */}
        {replyTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reply-modal-title"
          >
            <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-navy-950/20 dark:shadow-navy-950/70">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-400">
                    <MessageSquareReply size={14} />
                    Reply to Review
                  </span>
                  <h2
                    id="reply-modal-title"
                    className="mt-1 text-xl font-extrabold text-ink"
                  >
                    {replyTarget.customerName}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeReplyModal}
                  className="rounded-lg p-1.5 text-muted transition hover:bg-surface-alt hover:text-ink cursor-pointer"
                  aria-label="Close reply modal"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-line/60 bg-surface-alt p-3.5 text-xs text-muted">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink">
                    {replyTarget.serviceTitle}
                  </span>
                  <RatingStars rating={replyTarget.rating} size={13} />
                </div>
                {replyTarget.comment && (
                  <p className="mt-2 italic text-muted">
                    &ldquo;{replyTarget.comment}&rdquo;
                  </p>
                )}
              </div>

              <form onSubmit={handleReplySubmit} className="mt-4 space-y-4">
                {replyError && (
                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {replyError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="provider-reply-input"
                    className="block text-xs font-bold uppercase tracking-wide text-ink"
                  >
                    Your Reply *
                  </label>
                  <textarea
                    id="provider-reply-input"
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Thank the customer or address their feedback politely..."
                    className="mt-1.5 w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={closeReplyModal}
                    disabled={isSubmittingReply}
                    className="rounded-xl border border-line bg-surface-alt px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingReply}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-5 py-2 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <Send size={14} />
                    {isSubmittingReply ? "Sending..." : "Save Reply"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SellerLayout>
  );
};

export default ProviderReviews;
