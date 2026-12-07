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
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-600">
              <Sparkles size={16} />
              SELLER DASHBOARD
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your services, bookings and business performance.
            </p>
          </div>

          <Link
            to="/seller/services"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
          >
            <Plus size={19} />
            Add New Service
          </Link>
        </section>

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 p-6 shadow-xl shadow-brand-600/15 sm:p-8">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />
          <div className="absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/5" />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20">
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

            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-50">
              Manage your customer requests, deliver quality services and build
              your reputation.
            </p>

            <Link
              to="/seller/bookings"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-50"
            >
              View Booking Requests
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink-900">
              Business Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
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
              <h2 className="text-lg font-bold text-ink-900">
                New Booking Requests ({pendingRequests.length})
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Respond to your latest customer requests.
              </p>
            </div>

            <Link
              to="/seller/bookings"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-500"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading booking requests...
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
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
                  onView={() => navigate("/seller/bookings")}
                />
              ))}
            </div>
          )}
        </section>

        {/* Active Jobs */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink-900">
                Active Jobs ({activeJobs.length})
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Keep track of your ongoing services.
              </p>
            </div>

            <Link
              to="/seller/jobs"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 hover:text-brand-500"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading active jobs...
            </div>
          ) : activeJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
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
            <h2 className="text-lg font-bold text-ink-900">Quick Actions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your business quickly.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Link
              to="/seller/services"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <BriefcaseBusiness size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">Manage Services</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Update your service listings.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
              />
            </Link>

            <Link
              to="/seller/earnings"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                <Wallet size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">View Earnings</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Track your business revenue.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
              />
            </Link>

            <Link
              to="/seller/availability"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg sm:col-span-2 xl:col-span-1"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-accent-500 transition group-hover:bg-accent-500 group-hover:text-ink-900">
                <Clock3 size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">Availability</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Manage your working hours.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
              />
            </Link>
          </div>
        </section>
      </div>
    </SellerLayout>
  );
};

export default SellerDashboard;
