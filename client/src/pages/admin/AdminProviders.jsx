import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  BriefcaseBusiness,
  Search,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  IdCard,
  Layers,
  ShieldCheck,
  MapPin,
} from "lucide-react";

import AdminLayout from "../../components/admin/AdminLayout";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function getToken() {
  return Cookies.get("token") || localStorage.getItem("token") || "";
}

function normalizeProvider(p, index = 0) {
  const details = p.providerDetails || {};
  const rawStatus = String(
    p.verificationStatus || details.verificationStatus || p.status || "",
  ).toLowerCase();

  const isVerified =
    rawStatus === "approved" ||
    (rawStatus !== "rejected" &&
      (typeof p.isVerified === "boolean"
        ? p.isVerified
        : Boolean(details.isVerified)));

  const status = rawStatus || (isVerified ? "approved" : "pending");

  return {
    id: p._id || p.id || `PV-${100 + index}`,
    name: p.name || "Unnamed Provider",
    email: p.email || "",
    category: p.primaryCategory || p.category || details.category || "General",
    serviceArea: p.serviceArea || details.serviceArea || "Not specified",
    cnic: p.cnic || details.cnic || "Not provided",
    isVerified,
    status,
    date: p.createdAt
      ? new Date(p.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : p.date || "Recent",
  };
}

function StatusBadge({ status, isVerified }) {
  if (isVerified || status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 size={13} />
        Verified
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
      Pending
    </span>
  );
}

const AdminProviders = () => {
  const [providers, setProviders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("all"); // all | pending | approved | rejected

  const fetchProviders = useCallback(async () => {
    const token = getToken();
    setIsLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/providers`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });
      const list = res.data?.providers || res.data || [];
      if (Array.isArray(list)) {
        setProviders(list.map((item, idx) => normalizeProvider(item, idx)));
      }
    } catch (err) {
      console.error("Error fetching providers:", err);
      toast.error(
        err.response?.data?.message || "Failed to load providers from server.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const handleDecision = async (provider, decision) => {
    const nextVerified = decision === "approved";
    const token = getToken();
    const previousProviders = providers;

    setUpdatingId(provider.id);
    setProviders((prev) =>
      prev.map((item) =>
        item.id === provider.id
          ? { ...item, status: decision, isVerified: nextVerified }
          : item,
      ),
    );

    try {
      const res = await axios.patch(
        `${API_URL}/admin/providers/${provider.id}/verification`,
        {
          status: decision,
          isVerified: nextVerified,
          rejectionReason: nextVerified
            ? ""
            : "Rejected from providers directory by admin.",
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        },
      );

      if (res.data?.provider) {
        const updated = normalizeProvider(res.data.provider);
        setProviders((prev) =>
          prev.map((item) => (item.id === provider.id ? updated : item)),
        );
      }

      toast[decision === "approved" ? "success" : "info"](
        `${provider.name} ${decision === "approved" ? "approved" : "rejected"}.`,
      );
    } catch (err) {
      console.error("Error updating provider verification:", err);
      setProviders(previousProviders);
      toast.error(
        err.response?.data?.message ||
          "Could not update provider verification status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredProviders = providers.filter((p) => {
    const matchesTab =
      filterTab === "all" ||
      (filterTab === "approved" && (p.isVerified || p.status === "approved")) ||
      (filterTab === "pending" &&
        !p.isVerified &&
        p.status !== "rejected" &&
        (p.status === "pending" ||
          p.status === "incomplete" ||
          p.status === "submitted")) ||
      (filterTab === "rejected" && p.status === "rejected");

    if (!matchesTab) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    return (
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.serviceArea.toLowerCase().includes(q) ||
      p.cnic.toLowerCase().includes(q)
    );
  });

  const verifiedCount = providers.filter(
    (p) => p.isVerified || p.status === "approved",
  ).length;
  const pendingCount = providers.filter(
    (p) => !p.isVerified && p.status !== "rejected",
  ).length;
  const rejectedCount = providers.filter((p) => p.status === "rejected").length;

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header Section */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
            >
              <ArrowLeft size={14} />
              Back to Admin Overview
            </Link>

            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
              <BriefcaseBusiness size={16} />
              PROVIDER DIRECTORY &amp; VERIFICATION
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Service Providers
            </h1>

            <p className="mt-1.5 text-sm text-muted">
              Inspect provider details, verify credentials, and manage approval
              status.
            </p>
          </div>

          <Link
            to="/admin/verification"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600"
          >
            <ShieldCheck size={18} />
            Verification Queue
          </Link>
        </section>

        {/* Filter Tabs, Counts & Search */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors lg:flex-row lg:items-center lg:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: `All (${providers.length})` },
              { key: "pending", label: `Pending (${pendingCount})` },
              { key: "approved", label: `Verified (${verifiedCount})` },
              { key: "rejected", label: `Rejected (${rejectedCount})` },
            ].map((tab) => {
              const active = filterTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterTab(tab.key)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-brand-500 text-white shadow-sm shadow-brand-600/20"
                      : "border border-line bg-surface-alt text-muted hover:border-brand-500/40 hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            {isLoading && (
              <span className="ml-2 text-xs font-medium text-muted">
                Syncing...
              </span>
            )}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, category, CNIC..."
              className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 focus:outline-none"
            />
          </div>
        </section>

        {/* Providers Grid */}
        <section>
          {isLoading && providers.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
              Loading service providers...
            </div>
          ) : filteredProviders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                <BriefcaseBusiness size={22} />
              </div>
              <h2 className="mt-3 text-base font-bold text-ink">
                No providers found
              </h2>
              <p className="mt-1 text-sm text-muted">
                Try changing the status filter or search query.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredProviders.map((provider) => {
                const isBusy = updatingId === provider.id;

                return (
                  <div
                    key={provider.id}
                    className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-base font-extrabold text-brand-600 dark:text-brand-300">
                            {provider.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-ink">
                              {provider.name}
                            </h3>
                            <p className="flex items-center gap-1.5 text-xs text-muted">
                              <Mail size={13} />
                              {provider.email}
                            </p>
                          </div>
                        </div>

                        <StatusBadge
                          status={provider.status}
                          isVerified={provider.isVerified}
                        />
                      </div>

                      {/* Inner Details Box */}
                      <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl border border-line/60 bg-surface-alt p-3.5 text-xs sm:grid-cols-2">
                        <div className="flex items-center gap-2 text-ink">
                          <Layers
                            size={14}
                            className="shrink-0 text-brand-500"
                          />
                          <span className="font-semibold text-muted">
                            Category:
                          </span>
                          <span className="truncate font-medium">
                            {provider.category}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-ink">
                          <IdCard
                            size={14}
                            className="shrink-0 text-brand-500"
                          />
                          <span className="font-semibold text-muted">
                            CNIC:
                          </span>
                          <span className="truncate font-medium">
                            {provider.cnic}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-ink sm:col-span-2">
                          <MapPin
                            size={14}
                            className="shrink-0 text-brand-500"
                          />
                          <span className="font-semibold text-muted">
                            Service Area:
                          </span>
                          <span className="truncate font-medium">
                            {provider.serviceArea}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                      <span className="text-xs font-medium text-muted">
                        {provider.date}
                      </span>

                      <div className="flex items-center gap-2">
                        {!provider.isVerified &&
                          provider.status !== "approved" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleDecision(provider, "approved")
                              }
                              className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                            >
                              {isBusy ? "Saving..." : "Approve"}
                            </button>
                          )}

                        {provider.status !== "rejected" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDecision(provider, "rejected")}
                            className="rounded-xl border border-line bg-surface-alt px-3.5 py-2 text-xs font-bold text-ink transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                          >
                            {isBusy ? "Saving..." : "Reject"}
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
    </AdminLayout>
  );
};

export default AdminProviders;
