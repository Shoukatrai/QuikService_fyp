import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Wallet,
  Search,
  ArrowRight,
  Plus,
  Sparkles,
  Wrench,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";
import StatCard from "../../components/customer/StatCard";
import ReviewModal from "../../components/customer/ReviewModal";
import BookingCard from "../../components/cards/BookingCard";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function getStoredUser() {
  try {
    const raw = Cookies.get("user") || localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const Dashboard = () => {
  const navigate = useNavigate();
  const currentUser = useMemo(() => getStoredUser(), []);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReviewBooking, setSelectedReviewBooking] = useState(null);

  const fetchCustomerBookings = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/booking`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const list = res.data?.data || res.data?.bookings || res.data || [];
      setBookings(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch customer bookings:", err);
      toast.error(
        err.response?.data?.message || "Failed to load your bookings.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomerBookings();
  }, [fetchCustomerBookings]);

  const stats = useMemo(() => {
    const getStatus = (b) => String(b?.status || "pending").toLowerCase();

    const activeCount = bookings.filter((b) =>
      ["accepted", "on_the_way", "in_progress"].includes(getStatus(b)),
    ).length;

    const completedCount = bookings.filter(
      (b) => getStatus(b) === "completed",
    ).length;

    const pendingCount = bookings.filter(
      (b) => getStatus(b) === "pending",
    ).length;

    return [
      {
        title: "Total Bookings",
        value: String(bookings.length).padStart(2, "0"),
        description: "All time bookings",
        icon: CalendarDays,
        color: "brand",
      },
      {
        title: "Active Bookings",
        value: String(activeCount).padStart(2, "0"),
        description: "Currently active",
        icon: Clock3,
        color: "blue",
      },
      {
        title: "Completed",
        value: String(completedCount).padStart(2, "0"),
        description: "Successfully completed",
        icon: CheckCircle2,
        color: "green",
      },
      {
        title: "Pending",
        value: String(pendingCount).padStart(2, "0"),
        description: "Awaiting acceptance",
        icon: Wallet,
        color: "amber",
      },
    ];
  }, [bookings]);

  const recentBookings = bookings.slice(0, 4);
  const firstName = currentUser?.name?.split(" ")[0] || "Customer";

  return (
    <CustomerLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
              <Sparkles size={16} />
              CUSTOMER DASHBOARD
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-2 text-sm text-muted">
              Manage your bookings and find trusted service providers.
            </p>
          </div>

          <Link
            to="/customer/services"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-xl"
          >
            <Plus size={19} />
            Book a Service
          </Link>
        </section>

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-brand-400/20 bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 p-6 shadow-xl shadow-brand-600/20 dark:shadow-brand-500/15 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/5" />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-xs">
              <Sparkles size={14} />
              Trusted Home Services
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Your Home Deserves
              <br />
              The Best Care!
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-100">
              Discover trusted local professionals and get your home services
              done without any hassle.
            </p>

            <Link
              to="/customer/services"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-lg shadow-navy-950/15 transition-all hover:-translate-y-0.5 hover:bg-brand-50"
            >
              Explore Services
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink">Overview</h2>
            <p className="mt-1 text-sm text-muted">
              Your booking activity at a glance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </div>
        </section>

        {/* Recent Bookings */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">Recent Bookings</h2>
              <p className="mt-1 text-sm text-muted">
                Track your latest service requests.
              </p>
            </div>

            <Link
              to="/customer/bookings"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-500 transition hover:text-brand-400"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-muted">
              Loading your bookings...
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center">
              <p className="text-sm font-semibold text-ink">No bookings yet</p>
              <p className="mt-1 text-xs text-muted">
                Browse available services to create your first booking.
              </p>
              <Link
                to="/customer/services"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600"
              >
                <Plus size={15} />
                Book a Service
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <BookingCard
                  key={booking._id || booking.id}
                  booking={booking}
                  compact
                  onChat={(b) =>
                    navigate("/customer/messages", {
                      state: { bookingId: b._id || b.id },
                    })
                  }
                  onReview={(b) => setSelectedReviewBooking(b)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink">Quick Actions</h2>
            <p className="mt-1 text-sm text-muted">
              Everything you need in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Link
              to="/customer/services"
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white dark:text-brand-300 dark:group-hover:text-white">
                <Search size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink">Browse Services</h3>
                <p className="mt-1 text-xs text-muted">
                  Find your required service.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand-500"
              />
            </Link>

            <Link
              to="/customer/bookings"
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-white dark:text-amber-400 dark:group-hover:text-white">
                <CalendarDays size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink">My Bookings</h3>
                <p className="mt-1 text-xs text-muted">
                  Manage your service requests.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand-500"
              />
            </Link>

            <Link
              to="/customer/messages"
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40 sm:col-span-2 xl:col-span-1"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-500/15 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white dark:text-blue-400 dark:group-hover:text-white">
                <Wrench size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink">Contact Provider</h3>
                <p className="mt-1 text-xs text-muted">
                  Chat about your booking.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand-500"
              />
            </Link>
          </div>
        </section>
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
          selectedReviewBooking?.providerId?.name ||
          selectedReviewBooking?.providerName ||
          "Provider"
        }
        onReviewSubmitted={(createdReview) => {
          const targetId =
            selectedReviewBooking?._id || selectedReviewBooking?.id;
          setBookings((prev) =>
            prev.map((item) =>
              (item._id || item.id) === targetId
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

export default Dashboard;
