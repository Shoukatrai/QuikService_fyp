import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  Wallet,
  Search,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  User,
  Layers,
  TrendingUp,
  BriefcaseBusiness,
  FileText,
  X,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function normalizeEarningItem(item, idx = 0) {
  const customer = item.customer || item.customerId || {};
  const service = item.service || item.serviceId || {};
  const rawAmount = Number(
    item.earning ?? item.netAmount ?? item.amount ?? item.price ?? item.totalAmount ?? service.price ?? 0,
  );
  const rawDate =
    item.completedAt || item.paidAt || item.scheduledDate || item.createdAt || null;

  return {
    id: item._id || item.id || `ERN-${idx + 1}`,
    bookingCode:
      item.bookingCode ||
      (item._id
        ? `BK-${item._id.toString().slice(-6).toUpperCase()}`
        : `BK-${100 + idx}`),
    serviceTitle:
      item.serviceTitle || service.title || service.name || "Completed Service",
    category: item.category || service.category || "General",
    customerName: item.customerName || customer.name || "Customer",
    amount: Number.isFinite(rawAmount) ? rawAmount : 0,
    rawDate,
    dateLabel: rawDate
      ? new Date(rawDate).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : "Recent",
    paymentStatus: (item.paymentStatus || item.status || "completed").toLowerCase(),
    notes: item.notes || item.instructions || "",
  };
}

function isWithinPeriod(rawDate, period) {
  if (period === "all") return true;
  if (!rawDate) return true;

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return true;

  const now = new Date();
  if (period === "this_month") {
    return (
      parsed.getMonth() === now.getMonth() &&
      parsed.getFullYear() === now.getFullYear()
    );
  }

  if (period === "last_30_days") {
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return parsed >= thirtyDaysAgo;
  }

  return true;
}

const ProviderEarnings = () => {
  const [records, setRecords] = useState([]);
  const [summaryFromApi, setSummaryFromApi] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [periodFilter, setPeriodFilter] = useState("all"); // all | this_month | last_30_days
  const [selectedRecord, setSelectedRecord] = useState(null);

  const fetchEarnings = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setRecords([]);
      setSummaryFromApi(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/provider/earnings`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const list =
        res.data?.earnings ||
        res.data?.records ||
        res.data?.bookings ||
        (Array.isArray(res.data) ? res.data : []);

      if (res.data?.summary) {
        setSummaryFromApi(res.data.summary);
      } else {
        setSummaryFromApi(null);
      }

      if (Array.isArray(list)) {
        setRecords(list.map((item, idx) => normalizeEarningItem(item, idx)));
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.error("Error fetching provider earnings:", err);
      setRecords([]);
      setSummaryFromApi(null);
      toast.error(
        err.response?.data?.message || "Failed to load earnings from server.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  const filteredRecords = records.filter((item) => {
    if (!isWithinPeriod(item.rawDate, periodFilter)) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    return (
      item.bookingCode.toLowerCase().includes(q) ||
      item.serviceTitle.toLowerCase().includes(q) ||
      item.customerName.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const computedTotalEarned = records.reduce((sum, r) => sum + r.amount, 0);
  const computedThisMonth = records
    .filter((r) => isWithinPeriod(r.rawDate, "this_month"))
    .reduce((sum, r) => sum + r.amount, 0);

  const totalEarned =
    typeof summaryFromApi?.totalEarned === "number"
      ? summaryFromApi.totalEarned
      : computedTotalEarned;

  const thisMonthEarned =
    typeof summaryFromApi?.thisMonthEarned === "number"
      ? summaryFromApi.thisMonthEarned
      : computedThisMonth;

  const completedJobsCount =
    typeof summaryFromApi?.completedJobs === "number"
      ? summaryFromApi.completedJobs
      : records.length;

  const avgJobValue =
    completedJobsCount > 0
      ? Math.round(totalEarned / completedJobsCount)
      : 0;

  return (
    <SellerLayout>
      <div className="space-y-8">
        <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header Section */}
          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <Link
                to="/seller/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
              >
                <ArrowLeft size={14} />
                Back to Provider Dashboard
              </Link>

              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-600">
                <Wallet size={16} />
                REVENUE &amp; PAYOUTS
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                My Earnings
              </h1>

              <p className="mt-1.5 text-sm text-slate-500">
                Track completed jobs, monthly revenue, and service payout
                history.
              </p>
            </div>

            <Link
              to="/provider/active-jobs"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
            >
              View Active Jobs
            </Link>
          </section>

          {/* KPI Summary Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Total Earned
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Wallet size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink-900">
                PKR {totalEarned.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Cumulative completed revenue
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  This Month
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <TrendingUp size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink-900">
                PKR {thisMonthEarned.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Current calendar month earnings
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Completed Jobs
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <BriefcaseBusiness size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink-900">
                {completedJobsCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Finished customer bookings
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Avg. Job Value
                </span>
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600">
                  <CheckCircle2 size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink-900">
                PKR {avgJobValue.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Average per completed job
              </p>
            </div>
          </section>

          {/* Period Filter & Search Bar */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All Time" },
                { key: "this_month", label: "This Month" },
                { key: "last_30_days", label: "Last 30 Days" },
              ].map((tab) => {
                const active = periodFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setPeriodFilter(tab.key)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? "bg-brand-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}

              {isLoading && (
                <span className="ml-2 text-xs font-medium text-slate-400">
                  Loading from database...
                </span>
              )}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search booking, customer, service..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* Earnings History */}
          <section>
            {isLoading && records.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading earnings history...
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Wallet size={22} />
                </div>
                <h2 className="mt-3 text-base font-bold text-ink-900">
                  No earnings records found
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {searchQuery || periodFilter !== "all"
                    ? "Try clearing the search query or changing the time period."
                    : "Completed jobs will appear here with their earned amounts."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRecords.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="rounded-md bg-brand-50 px-2 py-0.5 font-bold text-brand-700">
                          {item.bookingCode}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Layers size={13} className="text-brand-600" />
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Calendar size={13} />
                          {item.dateLabel}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-ink-900">
                        {item.serviceTitle}
                      </h3>

                      <p className="flex items-center gap-1.5 text-xs text-slate-500">
                        <User size={13} className="text-slate-400" />
                        Customer: <span className="font-medium text-slate-700">{item.customerName}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <p className="text-lg font-extrabold text-emerald-700">
                          +PKR {item.amount.toLocaleString()}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                          <CheckCircle2 size={11} />
                          Completed
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedRecord(item)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                      >
                        <FileText size={14} />
                        Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Earning Record Details Modal */}
        {selectedRecord && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="earning-detail-title"
          >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                    <Wallet size={14} />
                    {selectedRecord.bookingCode}
                  </span>
                  <h2
                    id="earning-detail-title"
                    className="mt-1 text-xl font-extrabold text-ink-900"
                  >
                    {selectedRecord.serviceTitle}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close earning details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
                <p>
                  <span className="font-semibold">Customer:</span>{" "}
                  {selectedRecord.customerName}
                </p>
                <p>
                  <span className="font-semibold">Category:</span>{" "}
                  {selectedRecord.category}
                </p>
                <p>
                  <span className="font-semibold">Date:</span>{" "}
                  {selectedRecord.dateLabel}
                </p>
                <p>
                  <span className="font-semibold">Earned Amount:</span>{" "}
                  <span className="font-bold text-emerald-700">
                    PKR {selectedRecord.amount.toLocaleString()}
                  </span>
                </p>
                {selectedRecord.notes && (
                  <p>
                    <span className="font-semibold">Notes:</span>{" "}
                    {selectedRecord.notes}
                  </p>
                )}
              </div>

              <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SellerLayout>
  );
};

export default ProviderEarnings;