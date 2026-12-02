
import {
  CalendarDays,
  Wallet,
  BriefcaseBusiness,
  Star,
  ArrowRight,
  Plus,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import { Link } from "react-router-dom";

import SellerLayout from "../../components/seller/SellerLayout";
import SellerStatCard from "../../components/seller/SellerStatCard";
import BookingRequestCard from "../../components/seller/BookingRequestCard";
import ActiveJobCard from "../../components/seller/ActiveJobCard";

// Demo statistics
const stats = [
  {
    title: "Total Bookings",
    value: "48",
    description: "All time bookings",
    icon: CalendarDays,
    color: "brand",
  },
  {
    title: "Total Earnings",
    value: "Rs. 85,500",
    description: "Total recorded earnings",
    icon: Wallet,
    color: "green",
  },
  {
    title: "Active Jobs",
    value: "05",
    description: "Currently in progress",
    icon: BriefcaseBusiness,
    color: "blue",
  },
  {
    title: "Average Rating",
    value: "4.8",
    description: "Based on customer reviews",
    icon: Star,
    color: "amber",
  },
];

// Booking requests
const bookingRequests = [
  {
    id: "QS-2041",
    customer: "Ali Ahmed",
    service: "Plumbing Service",
    date: "Dec 04, 2026",
    time: "10:00 AM",
    location: "Gulshan-e-Iqbal",
    amount: 2500,
  },
  {
    id: "QS-2042",
    customer: "Usman Khan",
    service: "Electrical Repair",
    date: "Dec 05, 2026",
    time: "02:00 PM",
    location: "North Nazimabad",
    amount: 3500,
  },
];

// Active jobs
const activeJobs = [
  {
    id: "QS-2038",
    service: "Plumbing Service",
    date: "Dec 03, 2026",
    time: "11:00 AM",
    location: "Federal B Area",
    amount: 3000,
    status: "In Progress",
  },
  {
    id: "QS-2039",
    service: "Electrical Repair",
    date: "Dec 04, 2026",
    time: "03:00 PM",
    location: "Gulistan-e-Johar",
    amount: 4500,
    status: "Accepted",
  },
];

const SellerDashboard = () => {

  // Demo actions: Replace with API calls
  const handleAccept = (booking) => {
    alert(`Demo: Accept booking ${booking.id}`);
  };

  const handleReject = (booking) => {
    alert(`Demo: Reject booking ${booking.id}`);
  };

  const handleViewBooking = (booking) => {
    alert(`View booking ${booking.id}`);
  };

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
              Welcome back, Shoukat!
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
              Verified Service Provider
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Grow Your Business
              <br />
              With QuikService!
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-50">
              Manage your customer requests, deliver quality
              services and build your reputation.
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
              <SellerStatCard
                key={stat.title}
                {...stat}
              />
            ))}

          </div>
        </section>

        {/* Booking Requests */}
        <section>

          <div className="mb-5 flex items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-ink-900">
                New Booking Requests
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

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

            {bookingRequests.map((booking) => (
              <BookingRequestCard
                key={booking.id}
                booking={booking}
                onAccept={handleAccept}
                onReject={handleReject}
                onView={handleViewBooking}
              />
            ))}

          </div>
        </section>

        {/* Active Jobs */}
        <section>

          <div className="mb-5 flex items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-bold text-ink-900">
                Active Jobs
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

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

            {activeJobs.map((job) => (
              <ActiveJobCard
                key={job.id}
                job={job}
              />
            ))}

          </div>
        </section>

        {/* Quick Actions */}
        <section>

          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink-900">
              Quick Actions
            </h2>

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
                <h3 className="font-bold text-ink-900">
                  Manage Services
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Update your service listings.
                </p>
              </div>

              <ArrowRight size={17} className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600" />
            </Link>

            <Link
              to="/seller/earnings"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                <Wallet size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">
                  View Earnings
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Track your business revenue.
                </p>
              </div>

              <ArrowRight size={17} className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600" />
            </Link>

            <Link
              to="/seller/availability"
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg sm:col-span-2 xl:col-span-1"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-amber-50 text-accent-500 transition group-hover:bg-accent-500 group-hover:text-ink-900">
                <Clock3 size={22} />
              </div>

              <div>
                <h3 className="font-bold text-ink-900">
                  Availability
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Manage your working hours.
                </p>
              </div>

              <ArrowRight size={17} className="ml-auto text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600" />
            </Link>

          </div>
        </section>

      </div>

    </SellerLayout>
  );
};

export default SellerDashboard;
