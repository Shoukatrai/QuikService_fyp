import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Star,
  Search,
  Plus,
  Pencil,
  Trash2,
  MessageSquare,
  X,
  CalendarDays,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;

function getAuthToken() {
  return (
    Cookies.get("token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

function normalizeReview(raw) {
  const providerObj =
    typeof raw?.providerId === "object" && raw.providerId !== null
      ? raw.providerId
      : {};
  const serviceObj =
    typeof raw?.serviceId === "object" && raw.serviceId !== null
      ? raw.serviceId
      : {};

  return {
    _id: String(raw?._id || raw?.id || ""),
    bookingId: String(raw?.bookingId?._id || raw?.bookingId || ""),
    service:
      serviceObj.title || raw?.serviceTitle || raw?.service || "Home Service",
    provider:
      providerObj.name ||
      raw?.providerName ||
      raw?.provider ||
      "Service Provider",
    rating: Number(raw?.rating || 5),
    date: raw?.createdAt || raw?.date || new Date().toISOString(),
    comment: raw?.comment || "",
  };
}

const StarRating = ({ rating, size = 17 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={size}
        className={
          star <= rating
            ? "fill-amber-400 text-amber-400"
            : "fill-slate-100 text-slate-300"
        }
      />
    ))}
  </div>
);

const MyReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [completedBookings, setCompletedBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  const [form, setForm] = useState({
    bookingId: "",
    rating: 5,
    comment: "",
  });

  const fetchReviews = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/reviews/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(res.data?.reviews)
        ? res.data.reviews
        : Array.isArray(res.data)
          ? res.data
          : [];
      setReviews(list.map(normalizeReview));
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
      toast.error(err.response?.data?.message || "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCompletedBookings = useCallback(async () => {
    const token = getAuthToken();
    if (!token) return;

    try {
      const res = await axios.get(`${API_URL}/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(res.data?.bookings)
        ? res.data.bookings
        : Array.isArray(res.data)
          ? res.data
          : [];
      const done = list.filter(
        (b) => String(b?.status || "").toLowerCase() === "completed",
      );
      setCompletedBookings(done);
    } catch {
      // Optional endpoint; ignore if unavailable
    }
  }, []);

  useEffect(() => {
    fetchReviews();
    fetchCompletedBookings();
  }, [fetchReviews, fetchCompletedBookings]);

  const reviewableBookings = useMemo(() => {
    const reviewedBookingIds = new Set(
      reviews.map((r) => String(r.bookingId)).filter(Boolean),
    );
    return completedBookings.filter(
      (b) => !reviewedBookingIds.has(String(b._id)),
    );
  }, [completedBookings, reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        `${review.service} ${review.provider} ${review.comment}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesRating =
        ratingFilter === "All" || review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      ).toFixed(1)
    : "0.0";

  const openAddModal = () => {
    setEditingReview(null);
    setForm({
      bookingId: reviewableBookings[0]?._id || "",
      rating: 5,
      comment: "",
    });
    setShowModal(true);
  };

  const openEditModal = (review) => {
    setEditingReview(review);
    setForm({
      bookingId: review.bookingId,
      rating: review.rating,
      comment: review.comment,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const token = getAuthToken();
    if (!token) {
      toast.error("Please sign in again.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingReview) {
        const res = await axios.patch(
          `${API_URL}/reviews/${editingReview._id}`,
          {
            rating: form.rating,
            comment: form.comment.trim(),
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const updated = res.data?.review
          ? normalizeReview(res.data.review)
          : {
              ...editingReview,
              rating: form.rating,
              comment: form.comment.trim(),
            };

        setReviews((prev) =>
          prev.map((item) => (item._id === editingReview._id ? updated : item)),
        );
        toast.success(res.data?.message || "Review updated!");
      } else {
        if (!form.bookingId) {
          toast.error("Please select a completed booking.");
          setSubmitting(false);
          return;
        }

        const res = await axios.post(
          `${API_URL}/reviews`,
          {
            bookingId: form.bookingId,
            rating: form.rating,
            comment: form.comment.trim(),
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (res.data?.review) {
          setReviews((prev) => [normalizeReview(res.data.review), ...prev]);
        } else {
          await fetchReviews();
        }
        toast.success(res.data?.message || "Review submitted!");
      }

      setShowModal(false);
      setEditingReview(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save your review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!reviewId || deletingId) return;
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    const token = getAuthToken();
    if (!token) {
      toast.error("Please sign in again.");
      return;
    }

    setDeletingId(reviewId);
    try {
      const res = await axios.delete(`${API_URL}/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setReviews((prev) => prev.filter((item) => item._id !== reviewId));
      toast.success(res.data?.message || "Review deleted!");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not delete this review.",
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-page px-4 py-6 text-ink transition-colors sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-sm font-semibold text-brand-500 dark:text-brand-400">
                CUSTOMER DASHBOARD
              </p>

              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                My Reviews
              </h1>

              <p className="mt-1 text-sm text-muted">
                Manage your feedback and share your service experiences.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 self-start rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
            >
              <Plus size={18} />
              Write a Review
            </button>
          </div>

          {/* Stats */}
          <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-3">
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:p-5">
              <p className="text-xs font-medium text-muted sm:text-sm">
                Total Reviews
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-ink">
                {reviews.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:p-5">
              <p className="text-xs font-medium text-muted sm:text-sm">
                Average Rating
              </p>
              <div className="mt-2 flex items-center gap-2">
                <h2 className="text-2xl font-extrabold text-ink">
                  {averageRating}
                </h2>
                <Star className="fill-amber-400 text-amber-400" size={20} />
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:p-5 lg:col-span-1">
              <p className="text-xs font-medium text-muted sm:text-sm">
                Five Star Reviews
              </p>
              <div className="mt-2 flex items-center gap-2">
                <h2 className="text-2xl font-extrabold text-ink">
                  {reviews.filter((r) => r.rating === 5).length}
                </h2>
                <StarRating rating={5} size={15} />
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />

                <input
                  type="text"
                  placeholder="Search service, provider or review..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-alt py-3 pl-10 pr-4 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                />
              </div>

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 cursor-pointer"
              >
                <option value="All" className="bg-surface text-ink">
                  All Ratings
                </option>
                <option value="5" className="bg-surface text-ink">
                  5 Stars
                </option>
                <option value="4" className="bg-surface text-ink">
                  4 Stars
                </option>
                <option value="3" className="bg-surface text-ink">
                  3 Stars
                </option>
                <option value="2" className="bg-surface text-ink">
                  2 Stars
                </option>
                <option value="1" className="bg-surface text-ink">
                  1 Star
                </option>
              </select>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Your Feedback</h2>
              <span className="text-xs text-muted">
                {filteredReviews.length} reviews
              </span>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-line bg-surface p-12 text-center text-sm text-muted">
                Loading your reviews...
              </div>
            ) : filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <div
                  key={review._id}
                  className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40 sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-ink">
                          {review.service}
                        </h3>

                        <span className="rounded-full bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
                          {review.provider}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <StarRating rating={review.rating} />

                        <span className="text-xs font-bold text-ink">
                          {review.rating}.0 / 5
                        </span>

                        <span className="flex items-center gap-1 text-xs text-muted">
                          <CalendarDays size={14} className="text-brand-500" />
                          {new Date(review.date).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      {review.comment && (
                        <p className="mt-4 text-sm leading-7 text-ink/90">
                          {review.comment}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-2 border-t border-line pt-3 sm:border-0 sm:pt-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(review)}
                        className="flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-2 text-xs font-semibold text-ink transition hover:border-brand-500 hover:bg-brand-500/15 hover:text-brand-600 dark:hover:text-brand-300 cursor-pointer"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={deletingId === review._id}
                        onClick={() => handleDelete(review._id)}
                        className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 size={14} />
                        {deletingId === review._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-14 text-center">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                  <MessageSquare size={24} />
                </div>

                <h3 className="font-bold text-ink">No reviews found</h3>

                <p className="mt-2 text-sm text-muted">
                  Try another search or rating filter, or write a review for a
                  completed booking.
                </p>

                {(search || ratingFilter !== "All") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setRatingFilter("All");
                    }}
                    className="mt-4 text-sm font-semibold text-brand-500 transition hover:text-brand-400 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Add / Edit Review Modal */}
        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
          >
            <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-2xl shadow-navy-950/20 dark:shadow-navy-950/70 sm:p-7">
              <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-ink">
                    {editingReview ? "Edit Review" : "Write a Review"}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {editingReview
                      ? `${editingReview.service} — ${editingReview.provider}`
                      : "Select a completed booking and share your experience."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 text-muted transition hover:bg-surface-alt hover:text-ink cursor-pointer"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {!editingReview && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-ink">
                      Completed Booking
                    </label>

                    {reviewableBookings.length > 0 ? (
                      <select
                        required
                        value={form.bookingId}
                        onChange={(e) =>
                          setForm({ ...form, bookingId: e.target.value })
                        }
                        className="w-full rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                      >
                        {reviewableBookings.map((b) => {
                          const sTitle =
                            b.serviceId?.title ||
                            b.serviceTitle ||
                            "Home Service";
                          const pName =
                            b.providerId?.name || b.providerName || "Provider";
                          return (
                            <option
                              key={b._id}
                              value={b._id}
                              className="bg-surface text-ink"
                            >
                              {sTitle} — {pName}
                            </option>
                          );
                        })}
                      </select>
                    ) : (
                      <input
                        required
                        value={form.bookingId}
                        onChange={(e) =>
                          setForm({ ...form, bookingId: e.target.value })
                        }
                        placeholder="Enter completed Booking ID"
                        className="w-full rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                      />
                    )}
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink">
                    Your Rating
                  </label>

                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm({ ...form, rating: star })}
                        aria-label={`Rate ${star} stars`}
                        className="rounded-lg p-1 transition hover:scale-110 cursor-pointer"
                      >
                        <Star
                          size={30}
                          className={
                            star <= form.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted/40"
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink">
                    Your Review
                  </label>

                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={form.comment}
                    onChange={(e) =>
                      setForm({ ...form, comment: e.target.value })
                    }
                    placeholder="Write about your experience..."
                    className="w-full resize-none rounded-xl border border-line bg-surface-alt px-4 py-3 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    disabled={submitting}
                    className="flex-1 rounded-xl border border-line bg-surface-alt px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-500 disabled:opacity-50 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:opacity-50 cursor-pointer"
                  >
                    {submitting
                      ? "Saving..."
                      : editingReview
                        ? "Save Changes"
                        : "Submit Review"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

export default MyReviews;
