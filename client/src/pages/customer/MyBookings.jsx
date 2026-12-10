import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { Search, X, ClipboardList } from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";
import ReviewModal from "../../components/customer/ReviewModal";
import BookingCard from "../../components/cards/BookingCard";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function getNormalizedStatus(status) {
  return String(status || "pending")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

const MyBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedReviewBooking, setSelectedReviewBooking] = useState(null);

  const filters = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "on_the_way", label: "On the Way" },
    { key: "in_progress", label: "In Progress" },
    { key: "completed", label: "Completed" },
    { key: "cancelled", label: "Cancelled" },
  ];

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      const res = await axios.get(`${API_URL}/booking`, { headers });
      const rawList =
        res?.data?.data ||
        (Array.isArray(res?.data?.data) ? res?.data?.data : []);
      console.log("rawList", rawList);
      setBookings(Array.isArray(rawList) ? rawList : []);
      console.log("bookings", bookings);
    } catch (err) {
      setBookings([]);
      toast.error(err.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const query = search.toLowerCase().trim();

    return bookings.filter((booking) => {
      const id = String(booking._id || booking.id || "");
      const code = booking.bookingCode || `QS-${id.slice(-4).toUpperCase()}`;
      const serviceTitle =
        booking.serviceId?.title ||
        booking.serviceTitle ||
        (typeof booking.service === "string" ? booking.service : "");
      const providerName =
        booking.providerId?.businessName ||
        booking.providerId?.name ||
        booking.providerName ||
        "";
      const status = getNormalizedStatus(booking.status);

      const matchesSearch =
        !query ||
        serviceTitle.toLowerCase().includes(query) ||
        providerName.toLowerCase().includes(query) ||
        id.toLowerCase().includes(query) ||
        code.toLowerCase().includes(query);

      const matchesFilter = activeFilter === "all" || status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [bookings, search, activeFilter]);

  const handleCancelBooking = async (booking) => {
    const bookingId = String(booking?._id || booking?.id || "");
    if (!bookingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );
    if (!confirmed) return;

    setCancellingId(bookingId);
    const token = Cookies.get("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      await axios.patch(
        `${API_URL}/booking/${bookingId}/status`,
        { status: "cancelled" },
        { headers },
      );

      setBookings((prev) =>
        prev.map((item) =>
          String(item._id || item.id) === bookingId
            ? { ...item, status: "cancelled" }
            : item,
        ),
      );
      toast.success("Booking cancelled.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const stats = useMemo(
    () => [
      {
        label: "Total Bookings",
        value: bookings.length,
        color: "text-ink",
      },
      {
        label: "Pending",
        value: bookings.filter(
          (b) => getNormalizedStatus(b.status) === "pending",
        ).length,
        color: "text-amber-600 dark:text-amber-400",
      },
      {
        label: "Active / Accepted",
        value: bookings.filter((b) =>
          ["accepted", "on_the_way", "in_progress"].includes(
            getNormalizedStatus(b.status),
          ),
        ).length,
        color: "text-brand-600 dark:text-brand-400",
      },
      {
        label: "Completed",
        value: bookings.filter(
          (b) => getNormalizedStatus(b.status) === "completed",
        ).length,
        color: "text-emerald-600 dark:text-emerald-400",
      },
    ],
    [bookings],
  );

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-page px-4 py-6 text-ink transition-colors sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-sm font-semibold text-brand-500 dark:text-brand-400">
                CUSTOMER DASHBOARD
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                My Bookings
              </h1>
              <p className="mt-1 text-sm text-muted">
                Track and manage all your service bookings.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-sm">
              <ClipboardList size={18} className="text-brand-500" />
              {bookings.length} Bookings
            </div>
          </div>

          {/* Stats */}
          <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:p-5"
              >
                <p className="text-xs font-medium text-muted sm:text-sm">
                  {stat.label}
                </p>
                <h2 className={`mt-2 text-2xl font-extrabold ${stat.color}`}>
                  {stat.value}
                </h2>
              </div>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors sm:p-5">
            <div className="relative mb-4">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="text"
                placeholder="Search service, provider or booking ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-alt py-3 pl-11 pr-10 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink cursor-pointer"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                    activeFilter === filter.key
                      ? "bg-brand-500 text-white shadow-sm shadow-brand-600/20"
                      : "border border-line bg-surface-alt text-muted hover:border-brand-500/40 hover:text-ink"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Booking List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Your Bookings</h2>
              <span className="text-xs text-muted">
                {filteredBookings.length} results
              </span>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-36 animate-pulse rounded-2xl border border-line bg-surface"
                  />
                ))}
              </div>
            ) : filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => {
                const bookingId = String(booking._id || booking.id || "");
                return (
                  <BookingCard
                    key={bookingId}
                    booking={booking}
                    isCancelling={cancellingId === bookingId}
                    onChat={(b) =>
                      navigate("/customer/messages", {
                        state: { bookingId: b._id || b.id },
                      })
                    }
                    onReview={(b) => setSelectedReviewBooking(b)}
                    onCancel={handleCancelBooking}
                  />
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-14 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                  <ClipboardList size={27} />
                </div>
                <h3 className="text-lg font-bold text-ink">
                  No bookings found
                </h3>
                <p className="mt-2 text-sm text-muted">
                  {bookings.length === 0
                    ? "You haven't placed any service bookings yet."
                    : "Try changing your search or selected filter."}
                </p>
                {bookings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setActiveFilter("all");
                    }}
                    className="mt-5 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ReviewModal
        isOpen={Boolean(selectedReviewBooking)}
        onClose={() => setSelectedReviewBooking(null)}
        bookingId={selectedReviewBooking?._id || selectedReviewBooking?.id}
        serviceTitle={
          selectedReviewBooking?.serviceId?.title ||
          selectedReviewBooking?.serviceTitle ||
          "Service"
        }
        providerName={
          selectedReviewBooking?.providerId?.businessName ||
          selectedReviewBooking?.providerId?.name ||
          selectedReviewBooking?.providerName ||
          "Service Provider"
        }
        onReviewSubmitted={(createdReview) => {
          const targetId = String(
            selectedReviewBooking?._id || selectedReviewBooking?.id || "",
          );
          setBookings((prev) =>
            prev.map((item) =>
              String(item._id || item.id) === targetId
                ? {
                    ...item,
                    isReviewed: true,
                    reviewId: createdReview?._id || true,
                  }
                : item,
            ),
          );
        }}
      />
    </CustomerLayout>
  );
};

export default MyBookings;
