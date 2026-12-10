import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Wallet,
  BriefcaseBusiness,
  Star,
  ArrowRight,
  Plus,
  Sparkles,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import SellerLayout from "../../components/provider/ProviderLayout";
import SellerStatCard from "../../components/provider/SellerStatCard";
import BookingRequestCard from "../../components/provider/BookingRequestCard";
import ActiveJobCard from "../../components/provider/ActiveJobCard";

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

function formatStatusLabel(status) {
  return String(status || "pending")
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function normalizeBooking(b) {
  const scheduled = b.scheduledDate || b.date || b.createdAt;
  const formattedDate = scheduled
    ? new Date(scheduled).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "Scheduled";

  return {
    id: b._id || b.id,
    shortId:
      b.bookingCode ||
      `QS-${String(b._id || b.id)
        .slice(-4)
        .toUpperCase()}`,
    customer: b.customerId?.name || b.customerName || "Customer",
    service: b.serviceId?.title || b.serviceTitle || "Service",
    date: formattedDate,
    time: b.scheduledTime || b.timeSlot || "Flexible",
    location: b.address || b.customerId?.address || "Karachi",
    amount: Number(b.totalAmount ?? b.price ?? b.serviceId?.price ?? 0),
    rawStatus: String(b.status || "pending").toLowerCase(),
    status: formatStatusLabel(b.status),
    rating: Number(b.rating || 0),
  };
}

const SellerDashboard = () => {
  const navigate = useNavigate();
  const currentUser = useMemo(() => getStoredUser(), []);

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBookings = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/provider/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.bookings || res.data || [];
      setBookings(Array.isArray(list) ? list.map(normalizeBooking) : []);
    } catch (err) {
      console.error("Failed to fetch provider bookings:", err);
      toast.error(
        err.response?.data?.message || "Failed to load dashboard data.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusUpdate = async (booking, nextStatus) => {
    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again.");
      return;
    }

    const previous = bookings;
    setBookings((prev) =>
      prev.map((item) =>
        item.id === booking.id
          ? {
              ...item,
              rawStatus: nextStatus,
              status: formatStatusLabel(nextStatus),
            }
          : item,
      ),
    );

    try {
      await axios.patch(
        `${API_URL}/provider/bookings/${booking.id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      toast.success(
        `Booking ${nextStatus === "accepted" ? "accepted" : "rejected"}.`,
      );
    } catch (err) {
      setBookings(previous);
      toast.error(
        err.response?.data?.message || "Could not update booking status.",
      );
    }
  };

  // Filtered lists
  const pendingRequests = bookings
    .filter((b) => b.rawStatus === "pending")
    .slice(0, 4);

  const activeJobs = bookings
    .filter((b) =>
      ["accepted", "on_the_way", "in_progress"].includes(b.rawStatus),
    )
    .slice(0, 4);

  // Dynamic statistics
  const stats = useMemo(() => {
    const completedBookings = bookings.filter(
      (b) => b.rawStatus === "completed",
    );
    const totalEarnings = completedBookings.reduce(
      (sum, b) => sum + b.amount,
      0,
    );
    const rated = completedBookings.filter((b) => b.rating > 0);
    const avgRating = rated.length
      ? (rated.reduce((sum, b) => sum + b.rating, 0) / rated.length).toFixed(1)
      : "New";

    return [
      {
        title: "Total Bookings",
        value: String(bookings.length),
        description: "All time bookings",
        icon: CalendarDays,
        color: "brand",
      },
      {
        title: "Total Earnings",
        value: `Rs. ${totalEarnings.toLocaleString()}`,
        description: "From completed jobs",
        icon: Wallet,
        color: "green",
      },
      {
        title: "Active Jobs",
        value: String(activeJobs.length).padStart(2, "0"),
        description: "Accepted & in progress",
        icon: BriefcaseBusiness,
        color: "blue",
      },
      {
        title: "Average Rating",
        value: avgRating,
        description: rated.length
          ? `Based on ${rated.length} reviews`
          : "No reviews yet",
        icon: Star,
        color: "amber",
      },
    ];
  }, [bookings, activeJobs.length]);

  const firstName = currentUser?.name?.split(" ")[0] || "Provider";
  const isVerified = Boolean(
    currentUser?.isVerified || currentUser?.providerDetails?.isVerified,
  );

  return (
    <SellerLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
              <Sparkles size={16} />
              PROVIDER DASHBOARD
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-2 text-sm text-muted">
              Manage your services, bookings and business performance.
            </p>
          </div>

          <Link
            to="/provider/services"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600"
          >
            <Plus size={19} />
            Add New Service
          </Link>
        </section>

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-brand-400/20 bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 p-6 shadow-xl shadow-brand-600/20 dark:shadow-brand-500/15 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/5" />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-xs">
              <CheckCircle2 size={14} />
              {isVerified
                ? "Verified Service Provider"
                : "Verification Pending"}
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Grow Your Business
              <br />
              With QuikService!
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-100">
              Manage your customer requests, deliver quality services and build
              your reputation.
            </p>

            <Link
              to="/provider/bookings"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-lg shadow-navy-950/15 transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              View Booking Requests
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink">Business Overview</h2>
            <p className="mt-1 text-sm text-muted">
              Your business performance at a glance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <SellerStatCard key={stat.title} {...stat} />
            ))}
          </div>
        </section>

        {/* Booking Requests */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">
                New Booking Requests ({pendingRequests.length})
              </h2>
              <p className="mt-1 text-sm text-muted">
                Respond to your latest customer requests.
              </p>
            </div>

            <Link
              to="/provider/bookings"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-500 transition hover:text-brand-400"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-muted">
              Loading booking requests...
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
              No pending booking requests right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {pendingRequests.map((booking) => (
                <BookingRequestCard
                  key={booking.id}
                  booking={{ ...booking, id: booking.shortId }}
                  onAccept={() => handleStatusUpdate(booking, "accepted")}
                  onReject={() => handleStatusUpdate(booking, "rejected")}
                  onView={() => navigate("/provider/bookings")}
                />
              ))}
            </div>
          )}
        </section>

        {/* Active Jobs */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">
                Active Jobs ({activeJobs.length})
              </h2>
              <p className="mt-1 text-sm text-muted">
                Keep track of your ongoing services.
              </p>
            </div>

            <Link
              to="/provider/jobs"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-500 transition hover:text-brand-400"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-line bg-surface p-8 text-center text-sm text-muted">
              Loading active jobs...
            </div>
          ) : activeJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
              No active jobs in progress.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {activeJobs.map((job) => (
                <ActiveJobCard key={job.id} job={{ ...job, id: job.shortId }} />
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink">Quick Actions</h2>
            <p className="mt-1 text-sm text-muted">
              Manage your business quickly.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Link
              to="/provider/services"
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white dark:text-brand-300 dark:group-hover:text-white">
                <BriefcaseBusiness size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink">Manage Services</h3>
                <p className="mt-1 text-xs text-muted">
                  Update your service listings.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand-500"
              />
            </Link>

            <Link
              to="/provider/earnings"
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white dark:text-emerald-400 dark:group-hover:text-white">
                <Wallet size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink">View Earnings</h3>
                <p className="mt-1 text-xs text-muted">
                  Track your business revenue.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-brand-500"
              />
            </Link>

            <Link
              to="/provider/availability"
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-lg hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40 sm:col-span-2 xl:col-span-1"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-white dark:text-amber-400 dark:group-hover:text-white">
                <Clock3 size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink">Availability</h3>
                <p className="mt-1 text-xs text-muted">
                  Manage your working hours.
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
    </SellerLayout>
  );
};

export default SellerDashboard;
