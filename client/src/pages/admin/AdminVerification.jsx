import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  IdCard,
  Layers,
  FileText,
  ExternalLink,
  X,
} from "lucide-react";

import AdminLayout from "../../components/admin/AdminLayout";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const INITIAL_APPLICATIONS = [
  {
    id: "PV-101",
    name: "Ahmed Khan",
    email: "ahmed@example.com",
    category: "Plumbing",
    cnic: "42101-1234567-1",
    documentUrl: "",
    documentName: "ahmed_cnic_front_back.pdf",
    status: "pending",
    decisionNote: "",
    date: "Dec 01, 2026",
  },
  {
    id: "PV-102",
    name: "Usman Ali",
    email: "usman@example.com",
    category: "Electrical",
    cnic: "42201-7654321-3",
    documentUrl: "",
    documentName: "usman_trade_license_cnic.jpg",
    status: "pending",
    decisionNote: "",
    date: "Dec 02, 2026",
  },
  {
    id: "PV-103",
    name: "Bilal Tariq",
    email: "bilal@example.com",
    category: "Home Cleaning",
    cnic: "42301-9876543-5",
    documentUrl: "",
    documentName: "bilal_verification_doc.pdf",
    status: "approved",
    decisionNote: "Verified CNIC and profile details.",
    date: "Nov 28, 2026",
  },
  {
    id: "PV-104",
    name: "Kamran Raza",
    email: "kamran@example.com",
    category: "Carpentry",
    cnic: "42401-5554433-7",
    documentUrl: "",
    documentName: "kamran_cnic_scan.jpg",
    status: "rejected",
    decisionNote: "Document image is blurry; please re-upload a clear copy.",
    date: "Nov 25, 2026",
  },
];

function normalizeApplication(item, index = 0) {
  const details = item.providerDetails || {};
  const isVerified = Boolean(details.isVerified ?? item.isVerified);
  const status =
    item.verificationStatus ||
    item.status ||
    (isVerified ? "approved" : "pending");

  return {
    id: item._id || item.id || `PV-${100 + index}`,
    name: item.name || "Unnamed Provider",
    email: item.email || "",
    category: details.category || item.category || "General",
    cnic: details.cnic || item.cnic || "Not provided",
    documentUrl: details.documentUrl || item.documentUrl || "",
    documentName:
      details.documentName || item.documentName || "verification_document.pdf",
    status,
    decisionNote: details.decisionNote || item.decisionNote || "",
    date: item.createdAt
      ? new Date(item.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : item.date || "Recent",
  };
}

function VerificationBadge({ status }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 size={13} />
        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200">
        <XCircle size={13} />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
      <Clock size={13} />
      Pending Review
    </span>
  );
}

const AdminVerification = () => {
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [isLoading, setIsLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending"); // pending | all | approved | rejected

  // Document inspection modal
  const [inspectDocApp, setInspectDocApp] = useState(null);

  // Reject reason modal
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectNote, setRejectNote] = useState("");
  const [rejectError, setRejectError] = useState("");

  const fetchApplications = useCallback(async () => {
    const token = Cookies.get("token");
    if (!token) return;

    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/providers/pending`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = res.data?.providers || res.data?.applications || res.data;
      if (Array.isArray(list)) {
        setApplications(list.map((item, idx) => normalizeApplication(item, idx)));
      }
    } catch (err) {
      // Fallback to /admin/providers if /pending endpoint is not separate
      try {
        const fallbackRes = await axios.get(`${API_URL}/admin/providers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const list = fallbackRes.data?.providers || fallbackRes.data;
        if (Array.isArray(list)) {
          setApplications(
            list.map((item, idx) => normalizeApplication(item, idx)),
          );
        }
      } catch (fallbackErr) {
        console.error("Error fetching verification applications:", fallbackErr);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const submitDecision = async (app, decision, note = "") => {
    const isApproved = decision === "approved";
    const token = Cookies.get("token");
    const previousApps = applications;

    setProcessingId(app.id);
    setApplications((prev) =>
      prev.map((item) =>
        item.id === app.id
          ? {
              ...item,
              status: decision,
              decisionNote: note || item.decisionNote,
            }
          : item,
      ),
    );

    if (token) {
      try {
        await axios.patch(
          `${API_URL}/admin/providers/${app.id}/verification`,
          {
            status: decision,
            isVerified: isApproved,
            decisionNote: note,
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } catch (err) {
        console.error("Verification update failed:", err);
        setApplications(previousApps);
        setProcessingId(null);
        toast.error(
          err.response?.data?.message ||
            "Could not update verification status.",
        );
        return;
      }
    }

    setProcessingId(null);
    toast[isApproved ? "success" : "info"](
      `${app.name}'s application ${isApproved ? "approved" : "rejected"}.`,
    );
  };

  const openRejectModal = (app) => {
    setRejectTarget(app);
    setRejectNote(app.decisionNote || "");
    setRejectError("");
  };

  const closeRejectModal = () => {
    if (processingId) return;
    setRejectTarget(null);
    setRejectNote("");
    setRejectError("");
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    const trimmedNote = rejectNote.trim();
    if (!trimmedNote) {
      setRejectError("Please provide a reason for rejection.");
      return;
    }

    const target = rejectTarget;
    setRejectTarget(null);
    setRejectNote("");
    setRejectError("");
    await submitDecision(target, "rejected", trimmedNote);
  };

  const filteredApps = applications.filter((app) => {
    const matchesStatus =
      statusFilter === "all" || app.status === statusFilter;
    if (!matchesStatus) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    return (
      app.name.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.category.toLowerCase().includes(q) ||
      app.cnic.toLowerCase().includes(q) ||
      app.id.toLowerCase().includes(q)
    );
  });

  const pendingCount = applications.filter((a) => a.status === "pending").length;
  const approvedCount = applications.filter(
    (a) => a.status === "approved",
  ).length;
  const rejectedCount = applications.filter(
    (a) => a.status === "rejected",
  ).length;

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header Section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
            >
              <ArrowLeft size={14} />
              Back to Admin Overview
            </Link>

            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-600">
              <ShieldCheck size={16} />
              PROVIDER ONBOARDING &amp; KYC
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Provider Verification
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Inspect CNIC details and verification documents before approving
              providers for live bookings.
            </p>
          </div>

          <Link
            to="/admin/providers"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-ink-900 shadow-lg shadow-accent-500/25 transition-all hover:-translate-y-0.5 hover:bg-accent-400"
          >
            All Providers
          </Link>
        </section>

        {/* Filter Tabs & Search */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "pending", label: `Pending (${pendingCount})` },
              { key: "all", label: `All (${applications.length})` },
              { key: "approved", label: `Approved (${approvedCount})` },
              { key: "rejected", label: `Rejected (${rejectedCount})` },
            ].map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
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
                Syncing...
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
              placeholder="Search name, CNIC, category..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* Applications List */}
        <section>
          {filteredApps.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <ShieldAlert size={22} />
              </div>
              <h2 className="mt-3 text-base font-bold text-ink-900">
                No verification applications found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try switching the status tab or clearing your search filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredApps.map((app) => {
                const isBusy = processingId === app.id;

                return (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-base font-extrabold text-brand-700">
                            {app.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-ink-900">
                              {app.name}
                            </h3>
                            <p className="flex items-center gap-1.5 text-xs text-slate-500">
                              <Mail size={13} />
                              {app.email}
                            </p>
                          </div>
                        </div>

                        <VerificationBadge status={app.status} />
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                        <div className="flex items-center gap-2 text-slate-700">
                          <Layers
                            size={14}
                            className="shrink-0 text-brand-600"
                          />
                          <span className="font-semibold">Category:</span>
                          <span className="truncate">{app.category}</span>
                        </div>

                        <div className="flex items-center gap-2 text-slate-700">
                          <IdCard
                            size={14}
                            className="shrink-0 text-brand-600"
                          />
                          <span className="font-semibold">CNIC:</span>
                          <span className="truncate">{app.cnic}</span>
                        </div>

                        <div className="flex items-center justify-between gap-2 sm:col-span-2">
                          <div className="flex min-w-0 items-center gap-2 text-slate-700">
                            <FileText
                              size={14}
                              className="shrink-0 text-brand-600"
                            />
                            <span className="font-semibold">Document:</span>
                            <span className="truncate">
                              {app.documentName}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setInspectDocApp(app)}
                            className="inline-flex shrink-0 items-center gap-1 font-bold text-brand-700 hover:underline"
                          >
                            Inspect
                            <ExternalLink size={12} />
                          </button>
                        </div>
                      </div>

                      {app.decisionNote && (
                        <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">
                            Note:{" "}
                          </span>
                          {app.decisionNote}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className="text-xs font-medium text-slate-400">
                        ID: {app.id} · {app.date}
                      </span>

                      <div className="flex items-center gap-2">
                        {app.status !== "approved" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              submitDecision(
                                app,
                                "approved",
                                "Verified provider credentials.",
                              )
                            }
                            className="rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
                          >
                            {isBusy ? "Saving..." : "Approve"}
                          </button>
                        )}

                        {app.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openRejectModal(app)}
                            className="rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Document Inspection Modal */}
      {inspectDocApp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                  <FileText size={14} />
                  Verification Document
                </span>
                <h2
                  id="doc-modal-title"
                  className="mt-1 text-xl font-extrabold text-ink-900"
                >
                  {inspectDocApp.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setInspectDocApp(null)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close document preview"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-700 space-y-1.5">
                <p>
                  <span className="font-semibold">Category:</span>{" "}
                  {inspectDocApp.category}
                </p>
                <p>
                  <span className="font-semibold">CNIC:</span>{" "}
                  {inspectDocApp.cnic}
                </p>
                <p>
                  <span className="font-semibold">File:</span>{" "}
                  {inspectDocApp.documentName}
                </p>
              </div>

              {inspectDocApp.documentUrl ? (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
                  <img
                    src={inspectDocApp.documentUrl}
                    alt={`${inspectDocApp.name} verification document`}
                    className="max-h-72 w-full rounded-lg object-contain"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-xs text-slate-500">
                  No direct document URL attached in demo data. Connect{" "}
                  <code className="font-semibold text-ink-900">
                    providerDetails.documentUrl
                  </code>{" "}
                  from your backend API to preview uploaded files.
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setInspectDocApp(null)}
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-600">
                  <XCircle size={14} />
                  Reject Application
                </span>
                <h2
                  id="reject-modal-title"
                  className="mt-1 text-xl font-extrabold text-ink-900"
                >
                  {rejectTarget.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeRejectModal}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close rejection modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="mt-4 space-y-4">
              {rejectError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                  {rejectError}
                </div>
              )}

              <div>
                <label
                  htmlFor="reject-reason"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                >
                  Rejection Reason *
                </label>
                <textarea
                  id="reject-reason"
                  rows={3}
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  placeholder="e.g. CNIC number does not match document or scan is unclear..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeRejectModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-red-700"
                >
                  Confirm Reject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminVerification;