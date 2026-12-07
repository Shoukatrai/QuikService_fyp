import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  Search,
  ArrowLeft,
  Clock,
  CheckCircle2,
  MapPin,
  User,
  Phone,
  DollarSign,
  Layers,
  MessageSquare,
  Navigation,
  Wrench,
  FileText,
  X,
  Check,
} from "lucide-react";
import SellerLayout from "../../components/provider/ProviderLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const ACTIVE_STATUSES = ["accepted", "on_the_way", "in_progress"];

const MILESTONE_STEPS = [
  { key: "accepted", label: "Accepted", icon: CheckCircle2 },
  { key: "on_the_way", label: "On the Way", icon: Navigation },
  { key: "in_progress", label: "In Progress", icon: Wrench },
  { key: "completed", label: "Completed", icon: Check },
];

const NEXT_STAGE_ACTION = {
  accepted: { nextStatus: "on_the_way", buttonLabel: "Mark On the Way" },
  on_the_way: { nextStatus: "in_progress", buttonLabel: "Start Work" },
  in_progress: { nextStatus: "completed", buttonLabel: "Complete Job" },
};

const STAGE_BADGE_MAP = {
  accepted: {
    label: "Accepted",
    className: "bg-brand-50 text-brand-700 ring-1 ring-brand-200",
  },
  on_the_way: {
    label: "On the Way",
    className: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
  },
};

function normalizeActiveJob(item, idx = 0) {
  const customer = item.customer || item.customerId || {};
  const service = item.service || item.serviceId || {};

  return {
    id: item._id || item.id || `JOB-${idx + 1}`,
    bookingCode:
      item.bookingCode ||
      (item._id
        ? `BK-${item._id.toString().slice(-6).toUpperCase()}`
        : `BK-${100 + idx}`),
    serviceTitle:
      item.serviceTitle || service.title || service.name || "Service Job",
    category: item.category || service.category || "General",
    customerName: item.customerName || customer.name || "Customer",
    customerPhone: item.customerPhone || customer.phone || "Not provided",
    address: item.address || item.location || "Address not specified",
    scheduledDate: item.scheduledDate
      ? new Date(item.scheduledDate).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : item.date || "Flexible Date",
    scheduledTime: item.scheduledTime || item.timeSlot || "Anytime",
    price: Number(item.price ?? item.totalAmount ?? service.price ?? 0),
    notes: item.notes || item.instructions || "",
    status: (item.status || "accepted").toLowerCase(),
  };
}

function StageBadge({ status }) {
  const badge = STAGE_BADGE_MAP[status] || STAGE_BADGE_MAP.accepted;
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}

function MilestoneStepper({ status }) {
  const activeIndex = Math.max(
    0,
    MILESTONE_STEPS.findIndex((step) => step.key === status),
  );

  return (
    <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
      <div className="grid grid-cols-4 gap-1.5">
        {MILESTONE_STEPS.map((step, index) => {
          const isReached = index <= activeIndex;
          const isCurrent = index === activeIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div
                className={`grid h-7 w-7 place-items-center rounded-full text-xs transition ${
                  isCurrent
                    ? "bg-brand-600 text-white shadow-sm"
                    : isReached
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200/80 text-slate-400"
                }`}
              >
                <Icon size={13} />
              </div>
              <span
                className={`mt-1 text-[11px] font-semibold leading-tight ${
                  isCurrent
                    ? "text-brand-700"
                    : isReached
                      ? "text-slate-700"
                      : "text-slate-400"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const ProviderActiveJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all"); // all | accepted | on_the_way | in_progress
  const [selectedJob, setSelectedJob] = useState(null);

  const fetchActiveJobs = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) {
      setJobs([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/provider/bookings`, {
        params: { status: "active" },
        headers: { Authorization: `Bearer ${token}` },
      });
      const rawList = res.data?.bookings || res.data?.jobs || res.data;
      if (Array.isArray(rawList)) {
        const normalized = rawList
          .map((item, idx) => normalizeActiveJob(item, idx))
          .filter((job) => ACTIVE_STATUSES.includes(job.status));
        setJobs(normalized);
      } else {
        setJobs([]);
      }
    } catch (err) {
      console.error("Error fetching active jobs:", err);
      setJobs([]);
      toast.error(
        err.response?.data?.message || "Failed to load active jobs.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveJobs();
  }, [fetchActiveJobs]);

  const handleAdvanceStage = async (job, nextStatus) => {
    const token = Cookies.get("token");
    if (!token) {
      toast.error("Please sign in again to update job progress.");
      return;
    }

    const previousJobs = jobs;
    setUpdatingId(job.id);

    if (nextStatus === "completed") {
      setJobs((prev) => prev.filter((item) => item.id !== job.id));
    } else {
      setJobs((prev) =>
        prev.map((item) =>
          item.id === job.id ? { ...item, status: nextStatus } : item,
        ),
      );
    }

    if (selectedJob?.id === job.id) {
      if (nextStatus === "completed") {
        setSelectedJob(null);
      } else {
        setSelectedJob((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    }

    try {
      await axios.patch(
        `${API_URL}/provider/bookings/${job.id}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (nextStatus === "completed") {
        toast.success(`Job ${job.bookingCode} marked as completed!`);
      } else {
        const stageLabel =
          STAGE_BADGE_MAP[nextStatus]?.label || nextStatus.replace("_", " ");
        toast.success(`Job ${job.bookingCode} updated to ${stageLabel}.`);
      }
    } catch (err) {
      console.error("Error advancing job stage:", err);
      setJobs(previousJobs);
      if (selectedJob?.id === job.id) {
        setSelectedJob(job);
      }
      toast.error(
        err.response?.data?.message || "Could not update job milestone.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const acceptedCount = jobs.filter((j) => j.status === "accepted").length;
  const onTheWayCount = jobs.filter((j) => j.status === "on_the_way").length;
  const inProgressCount = jobs.filter(
    (j) => j.status === "in_progress",
  ).length;

  const filteredJobs = jobs.filter((job) => {
    const matchesStage = stageFilter === "all" || job.status === stageFilter;
    if (!matchesStage) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    return (
      job.bookingCode.toLowerCase().includes(q) ||
      job.serviceTitle.toLowerCase().includes(q) ||
      job.customerName.toLowerCase().includes(q) ||
      job.category.toLowerCase().includes(q) ||
      job.address.toLowerCase().includes(q)
    );
  });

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
                <BriefcaseBusiness size={16} />
                ONGOING WORKFLOW
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                Active Jobs
              </h1>

              <p className="mt-1.5 text-sm text-slate-500">
                Track accepted jobs, update arrival and work milestones, and
                coordinate with customers.
              </p>
            </div>

            <Link
              to="/provider/bookings"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
            >
              Booking Requests
            </Link>
          </section>

          {/* Stage Filter Tabs & Search Bar */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: `All Active (${jobs.length})` },
                { key: "accepted", label: `Accepted (${acceptedCount})` },
                { key: "on_the_way", label: `On the Way (${onTheWayCount})` },
                {
                  key: "in_progress",
                  label: `In Progress (${inProgressCount})`,
                },
              ].map((tab) => {
                const active = stageFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStageFilter(tab.key)}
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
                placeholder="Search customer, service, ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* Active Jobs Grid */}
          <section>
            {isLoading && jobs.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading active jobs...
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <BriefcaseBusiness size={22} />
                </div>
                <h2 className="mt-3 text-base font-bold text-ink-900">
                  No active jobs found
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {searchQuery
                    ? "Try a different search keyword or clear the stage filter."
                    : "Accepted bookings in progress will appear here."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {filteredJobs.map((job) => {
                  const isBusy = updatingId === job.id;
                  const nextAction = NEXT_STAGE_ACTION[job.status];

                  return (
                    <div
                      key={job.id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
                    >
                      <div>
                        {/* Header Row */}
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-700">
                              <span className="rounded-md bg-brand-50 px-2 py-0.5 font-bold">
                                {job.bookingCode}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Layers size={13} />
                                {job.category}
                              </span>
                            </div>

                            <h3 className="mt-1.5 text-lg font-bold text-ink-900">
                              {job.serviceTitle}
                            </h3>
                          </div>

                          <StageBadge status={job.status} />
                        </div>

                        {/* Milestone Stepper */}
                        <MilestoneStepper status={job.status} />

                        {/* Job Details */}
                        <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                          <div className="flex items-center gap-2 text-slate-700">
                            <User
                              size={14}
                              className="shrink-0 text-brand-600"
                            />
                            <span className="font-semibold">Customer:</span>
                            <span className="truncate">{job.customerName}</span>
                          </div>

                          <div className="flex items-center gap-2 text-slate-700">
                            <Phone
                              size={14}
                              className="shrink-0 text-brand-600"
                            />
                            <span className="font-semibold">Phone:</span>
                            <span className="truncate">{job.customerPhone}</span>
                          </div>

                          <div className="flex items-center gap-2 text-slate-700">
                            <Clock
                              size={14}
                              className="shrink-0 text-brand-600"
                            />
                            <span className="font-semibold">Slot:</span>
                            <span className="truncate">
                              {job.scheduledDate} · {job.scheduledTime}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-slate-700">
                            <DollarSign
                              size={14}
                              className="shrink-0 text-brand-600"
                            />
                            <span className="font-semibold">Amount:</span>
                            <span className="font-bold text-ink-900">
                              PKR {job.price.toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-start gap-2 text-slate-700 sm:col-span-2">
                            <MapPin
                              size={14}
                              className="mt-0.5 shrink-0 text-brand-600"
                            />
                            <span className="font-semibold">Address:</span>
                            <span className="line-clamp-1">{job.address}</span>
                          </div>
                        </div>

                        {job.notes && (
                          <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-600">
                            <span className="font-semibold text-slate-700">
                              Instructions:{" "}
                            </span>
                            {job.notes}
                          </div>
                        )}
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedJob(job)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 transition hover:text-brand-700"
                          >
                            <FileText size={14} />
                            Details
                          </button>

                          <Link
                            to={`/seller/chat/${job.id}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                          >
                            <MessageSquare size={14} />
                            Chat
                          </Link>
                        </div>

                        {nextAction && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleAdvanceStage(job, nextAction.nextStatus)
                            }
                            className={`rounded-xl px-4 py-2 text-xs font-bold transition disabled:opacity-50 ${
                              nextAction.nextStatus === "completed"
                                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                : "bg-brand-600 text-white hover:bg-brand-700"
                            }`}
                          >
                            {isBusy ? "Updating..." : nextAction.buttonLabel}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Job Details Modal */}
        {selectedJob && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="active-job-detail-title"
          >
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                    <BriefcaseBusiness size={14} />
                    {selectedJob.bookingCode}
                  </span>
                  <h2
                    id="active-job-detail-title"
                    className="mt-1 text-xl font-extrabold text-ink-900"
                  >
                    {selectedJob.serviceTitle}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close job details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-5 space-y-3 text-xs text-slate-700">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-500">
                    Current Stage
                  </span>
                  <StageBadge status={selectedJob.status} />
                </div>

                <MilestoneStepper status={selectedJob.status} />

                <div className="space-y-2 rounded-xl bg-slate-50 p-4">
                  <p>
                    <span className="font-semibold">Customer:</span>{" "}
                    {selectedJob.customerName}
                  </p>
                  <p>
                    <span className="font-semibold">Phone:</span>{" "}
                    {selectedJob.customerPhone}
                  </p>
                  <p>
                    <span className="font-semibold">Category:</span>{" "}
                    {selectedJob.category}
                  </p>
                  <p>
                    <span className="font-semibold">Scheduled:</span>{" "}
                    {selectedJob.scheduledDate} · {selectedJob.scheduledTime}
                  </p>
                  <p>
                    <span className="font-semibold">Amount:</span> PKR{" "}
                    {selectedJob.price.toLocaleString()}
                  </p>
                  <p>
                    <span className="font-semibold">Address:</span>{" "}
                    {selectedJob.address}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="font-bold text-ink-900">Customer Notes</p>
                  <p className="mt-1 text-slate-600">
                    {selectedJob.notes || "No additional instructions."}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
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

export default ProviderActiveJobs;