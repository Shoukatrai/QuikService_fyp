import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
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
  Zap,
  Paintbrush,
  Hammer,
  Truck,
  Layers,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";
import StatCard from "../../components/customer/StatCard";
import BookingCard from "../../components/customer/BookingCard";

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

function getCategoryIcon(categoryOrTitle) {
  const text = String(categoryOrTitle || "").toLowerCase();
  if (text.includes("plumb")) return Wrench;
  if (text.includes("electr")) return Zap;
  if (text.includes("paint")) return Paintbrush;
  if (text.includes("clean")) return Sparkles;
  if (text.includes("carpent")) return Hammer;
  if (text.includes("mov")) return Truck;
  return Layers;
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

  const serviceTitle = b.serviceId?.title || b.serviceTitle || "Service";
  const category = b.serviceId?.category || b.category || serviceTitle;

  return {
    id: b._id || b.id,
    service: serviceTitle,
    provider: b.providerId?.name || b.providerName || "Assigned Provider",
    date: formattedDate,
    time: b.scheduledTime || b.timeSlot || "Flexible",
    address: b.address || "Karachi",
    amount: Number(b.totalAmount ?? b.price ?? b.serviceId?.price ?? 0),
    rawStatus: String(b.status || "pending").toLowerCase(),
    status: formatStatusLabel(b.status),
    icon: getCategoryIcon(category),
  };
}

const Dashboard = () => {
  const currentUser = useMemo(() => getStoredUser(), []);
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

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

      const list = res.data?.data || res.data || [];
      console.log("Fetched customer bookings:", list);
      setBookings(Array.isArray(list) ? list.map(normalizeBooking) : []);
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
    const activeCount = bookings.filter((b) =>
      ["accepted", "on_the_way", "in_progress"].includes(b.rawStatus),
    ).length;

    const completedCount = bookings.filter(
      (b) => b.rawStatus === "completed",
    ).length;

    const pendingCount = bookings.filter(
      (b) => b.rawStatus === "pending",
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
            <p className="flex items-center gap-2 text-sm font-semibold text-brand-600">
              <Sparkles size={16} />
              CUSTOMER DASHBOARD
            </p>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your bookings and find trusted service providers.
            </p>
          </div>

          <Link
            to="/customer/services"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400 hover:shadow-xl"
          >
            <Plus size={19} />
            Book a Service
          </Link>
        </section>

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 p-6 shadow-xl shadow-brand-600/15 sm:p-8">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />
          <div className="absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/5" />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20">
              <Sparkles size={14} />
              Trusted Home Services
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Your Home Deserves
              <br />
              The Best Care!
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-50">
              Discover trusted local professionals and get your home services
              done without any hassle.
            </p>

            <Link
              to="/customer/services"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-brand-50"
            >
              Explore Services
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink-900">Overview</h2>
            <p className="mt-1 text-sm text-slate-500">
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
              <h2 className="text-lg font-bold text-ink-900">
                Recent Bookings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track your latest service requests.
              </p>
            </div>

            <Link
              to="/customer/bookings"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-700 transition hover:text-brand-500"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading your bookings...
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-ink-900">
                No bookings yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Browse available services to create your first booking.
              </p>
              <Link
                to="/customer/services"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
              >
                <Plus size={15} />
                Book a Service
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <BookingCard
                  key={booking.rawId || booking.id}
                  booking={booking}
                />
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink-900">Quick Actions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Everything you need in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Link
              to="/customer/services"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-600/5"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                <Search size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">Browse Services</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Find your required service.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
              />
            </Link>

            <Link
              to="/customer/bookings"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-600/5"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-accent-500 transition group-hover:bg-accent-500 group-hover:text-ink-900">
                <CalendarDays size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">My Bookings</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Manage your service requests.
                </p>
              </div>

              <ArrowRight
                size={17}
                className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
              />
            </Link>

            <Link
              to="/customer/messages"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-600/5 sm:col-span-2 xl:col-span-1"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <Wrench size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">Contact Provider</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Chat about your booking.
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
    </CustomerLayout>
  );
};

export default Dashboard;
