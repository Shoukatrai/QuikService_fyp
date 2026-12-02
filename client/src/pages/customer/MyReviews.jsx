
import { useMemo, useState } from "react";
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

const initialReviews = [
  {
    id: 1,
    service: "Home Cleaning",
    provider: "Ali Services",
    rating: 5,
    date: "2026-11-28",
    comment:
      "Excellent service! The team was professional, punctual and did a great job. Highly recommended.",
  },
  {
    id: 2,
    service: "AC Repair",
    provider: "Cool Care Experts",
    rating: 4,
    date: "2026-11-20",
    comment:
      "Good experience overall. The technician fixed the AC quickly and explained everything.",
  },
  {
    id: 3,
    service: "Plumbing Service",
    provider: "Ahmed Plumbing",
    rating: 5,
    date: "2026-11-15",
    comment:
      "Very professional plumber. Arrived on time and fixed the leakage perfectly.",
  },
  {
    id: 4,
    service: "Electrical Repair",
    provider: "Power Fix",
    rating: 3,
    date: "2026-11-10",
    comment:
      "Service was okay, but the technician arrived later than expected.",
  },
];

const MyReviews = () => {
  const [reviews, setReviews] = useState(initialReviews);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  const [form, setForm] = useState({
    service: "",
    provider: "",
    rating: 5,
    comment: "",
  });

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        `${review.service} ${review.provider} ${review.comment}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesRating =
        ratingFilter === "All" ||
        review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const openAddModal = () => {
    setEditingReview(null);
    setForm({
      service: "",
      provider: "",
      rating: 5,
      comment: "",
    });
    setShowModal(true);
  };

  const openEditModal = (review) => {
    setEditingReview(review);
    setForm({
      service: review.service,
      provider: review.provider,
      rating: review.rating,
      comment: review.comment,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.service.trim() || !form.provider.trim() || !form.comment.trim()) {
      return;
    }

    if (editingReview) {
      setReviews((prev) =>
        prev.map((review) =>
          review.id === editingReview.id
            ? { ...review, ...form }
            : review
        )
      );
    } else {
      setReviews((prev) => [
        {
          id: Date.now(),
          ...form,
          date: new Date().toISOString().split("T")[0],
        },
        ...prev,
      ]);
    }

    setShowModal(false);
  };

  const deleteReview = (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    setReviews((prev) => prev.filter((review) => review.id !== id));
  };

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

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-sm font-semibold text-brand-600">
                CUSTOMER DASHBOARD
              </p>

              <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
                My Reviews
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage your feedback and share your service experiences.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 self-start rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
            >
              <Plus size={18} />
              Write a Review
            </button>
          </div>

          {/* Stats */}
          <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                Total Reviews
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-ink-900">
                {reviews.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                Average Rating
              </p>
              <div className="mt-2 flex items-center gap-2">
                <h2 className="text-2xl font-extrabold text-ink-900">
                  {averageRating}
                </h2>
                <Star className="fill-amber-400 text-amber-400" size={20} />
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 lg:col-span-1">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                Five Star Reviews
              </p>
              <div className="mt-2 flex items-center gap-2">
                <h2 className="text-2xl font-extrabold text-ink-900">
                  {reviews.filter((r) => r.rating === 5).length}
                </h2>
                <StarRating rating={5} size={15} />
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search service, provider or review..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                />
              </div>

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600 outline-none focus:border-brand-500"
              >
                <option value="All">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-900">
                Your Feedback
              </h2>
              <span className="text-xs text-slate-500">
                {filteredReviews.length} reviews
              </span>
            </div>

            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-ink-900">
                          {review.service}
                        </h3>

                        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                          {review.provider}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <StarRating rating={review.rating} />

                        <span className="text-xs font-bold text-slate-600">
                          {review.rating}.0 / 5
                        </span>

                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <CalendarDays size={14} />
                          {new Date(review.date).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-7 text-slate-600">
                        {review.comment}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 pt-3 sm:border-0 sm:pt-0">
                      <button
                        onClick={() => openEditModal(review)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        onClick={() => deleteReview(review.id)}
                        className="flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                <MessageSquare
                  size={32}
                  className="mx-auto mb-3 text-brand-500"
                />

                <h3 className="font-bold text-ink-900">
                  No reviews found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try another search or rating filter.
                </p>

                <button
                  onClick={() => {
                    setSearch("");
                    setRatingFilter("All");
                  }}
                  className="mt-4 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add / Edit Review Modal */}
        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
          >
            <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-ink-900">
                    {editingReview ? "Edit Review" : "Write a Review"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Share your experience with others.
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Service Name
                  </label>

                  <input
                    required
                    value={form.service}
                    onChange={(e) =>
                      setForm({ ...form, service: e.target.value })
                    }
                    placeholder="e.g. Home Cleaning"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Provider Name
                  </label>

                  <input
                    required
                    value={form.provider}
                    onChange={(e) =>
                      setForm({ ...form, provider: e.target.value })
                    }
                    placeholder="e.g. Ali Services"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Your Rating
                  </label>

                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm({ ...form, rating: star })}
                        aria-label={`Rate ${star} stars`}
                        className="rounded-lg p-1 transition hover:scale-110"
                      >
                        <Star
                          size={30}
                          className={
                            star <= form.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Your Review
                  </label>

                  <textarea
                    required
                    rows={4}
                    value={form.comment}
                    onChange={(e) =>
                      setForm({ ...form, comment: e.target.value })
                    }
                    placeholder="Write about your experience..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  />
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
                  >
                    {editingReview ? "Save Changes" : "Submit Review"}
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
