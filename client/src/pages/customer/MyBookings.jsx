
import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Search,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const bookingsData = [
  {
    id: "BK-1001",
    service: "Home Cleaning",
    provider: "Ali Services",
    date: "2026-12-05",
    time: "10:00 AM",
    location: "DHA Phase 6, Karachi",
    price: 2500,
    status: "Confirmed",
    image:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",
  },
  {
    id: "BK-1002",
    service: "AC Repair",
    provider: "Cool Care Experts",
    date: "2026-12-07",
    time: "02:30 PM",
    location: "Gulshan-e-Iqbal, Karachi",
    price: 1800,
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1631545806609-7c5c6b8b9b0c?w=600",
  },
  {
    id: "BK-1003",
    service: "Plumbing Service",
    provider: "Ahmed Plumbing",
    date: "2026-11-28",
    time: "11:00 AM",
    location: "Clifton, Karachi",
    price: 1500,
    status: "Completed",
    image:
      "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600",
  },
  {
    id: "BK-1004",
    service: "Electrical Repair",
    provider: "Power Fix",
    date: "2026-11-25",
    time: "04:00 PM",
    location: "North Nazimabad, Karachi",
    price: 2000,
    status: "Cancelled",
    image:
      "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600",
  },
];

const statusStyles = {
  Confirmed: "bg-brand-50 text-brand-700",
  Pending: "bg-amber-50 text-amber-700",
  Completed: "bg-blue-50 text-blue-700",
  Cancelled: "bg-red-50 text-red-600",
};

const statusIcons = {
  Confirmed: CheckCircle2,
  Pending: AlertCircle,
  Completed: CheckCircle2,
  Cancelled: XCircle,
};

const MyBookings = () => {
  const [bookings, setBookings] = useState(bookingsData);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const filters = ["All", "Pending", "Confirmed", "Completed", "Cancelled"];

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesSearch =
        booking.service.toLowerCase().includes(search.toLowerCase()) ||
        booking.provider.toLowerCase().includes(search.toLowerCase()) ||
        booking.id.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || booking.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [bookings, search, activeFilter]);

  const cancelBooking = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === id
          ? { ...booking, status: "Cancelled" }
          : booking
      )
    );
  };

  const stats = [
    {
      label: "Total Bookings",
      value: bookings.length,
      color: "text-ink-900",
    },
    {
      label: "Pending",
      value: bookings.filter((b) => b.status === "Pending").length,
      color: "text-amber-600",
    },
    {
      label: "Confirmed",
      value: bookings.filter((b) => b.status === "Confirmed").length,
      color: "text-brand-600",
    },
    {
      label: "Completed",
      value: bookings.filter((b) => b.status === "Completed").length,
      color: "text-blue-600",
    },
  ];

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-1 text-sm font-semibold text-brand-600">
                CUSTOMER DASHBOARD
              </p>
              <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
                My Bookings
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Track and manage all your service bookings.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm">
              <ClipboardList size={18} className="text-brand-600" />
              {bookings.length} Bookings
            </div>
          </div>

          {/* Stats */}
          <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
              >
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                  {stat.label}
                </p>
                <h2 className={`mt-2 text-2xl font-extrabold ${stat.color}`}>
                  {stat.value}
                </h2>
              </div>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="relative mb-4">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search service, provider or booking ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeFilter === filter
                      ? "bg-brand-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Booking List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink-900">
                Your Bookings
              </h2>
              <span className="text-xs text-slate-500">
                {filteredBookings.length} results
              </span>
            </div>

            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => {
                const StatusIcon = statusIcons[booking.status];

                return (
                  <div
                    key={booking.id}
                    className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">

                      {/* Service Image */}
                      <img
                        src={booking.image}
                        alt={booking.service}
                        className="h-44 w-full rounded-xl object-cover sm:h-28 sm:w-36"
                      />

                      {/* Booking Details */}
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-slate-400">
                            #{booking.id}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[booking.status]}`}
                          >
                            <StatusIcon size={13} />
                            {booking.status}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-ink-900">
                          {booking.service}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Provider: {booking.provider}
                        </p>

                        <div className="mt-3 flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:flex-wrap sm:gap-4 sm:text-sm">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={15} className="text-brand-600" />
                            {new Date(booking.date).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Clock size={15} className="text-brand-600" />
                            {booking.time}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <MapPin size={15} className="text-brand-600" />
                            {booking.location}
                          </span>
                        </div>
                      </div>

                      {/* Price and Action */}
                      <div className="flex flex-row items-center justify-between border-t border-slate-100 pt-4 sm:min-w-36 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                        <div>
                          <p className="text-xs text-slate-400">Total Price</p>
                          <p className="mt-1 text-xl font-extrabold text-ink-900">
                            Rs. {booking.price.toLocaleString()}
                          </p>
                        </div>

                        {booking.status === "Pending" ||
                        booking.status === "Confirmed" ? (
                          <button
                            onClick={() => cancelBooking(booking.id)}
                            className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                          >
                            Cancel Booking
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">
                            No actions available
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <ClipboardList size={27} />
                </div>
                <h3 className="text-lg font-bold text-ink-900">
                  No bookings found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or selected filter.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveFilter("All");
                  }}
                  className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default MyBookings;
