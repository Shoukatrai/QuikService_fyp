import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import {
  HelpCircle,
  Search,
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
  User,
  Mail,
  MessageSquare,
  X,
  RefreshCw,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function getToken() {
  return Cookies.get("token") || localStorage.getItem("token") || "";
}

function getTicketUser(ticket) {
  if (ticket?.user && typeof ticket.user === "object") return ticket.user;
  if (ticket?.userId && typeof ticket.userId === "object") return ticket.userId;
  return {
    name: ticket?.userName || ticket?.name || "Unknown User",
    email: ticket?.userEmail || ticket?.email || "",
  };
}

function TicketStatusBadge({ status }) {
  const s = String(status || "open").toLowerCase();

  if (s === "resolved" || s === "closed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
        <CheckCircle2 size={13} />
        {s === "closed" ? "Closed" : "Resolved"}
      </span>
    );
  }

  if (s === "in_review") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/30">
        <Clock size={13} />
        In Review
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
      <AlertCircle size={13} />
      Open
    </span>
  );
}

const AdminSupport = () => {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Active ticket reply modal
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [nextStatus, setNextStatus] = useState("resolved");
  const [savingReply, setSavingReply] = useState(false);

  const fetchTickets = useCallback(async () => {
    const token = getToken();
    setIsLoading(true);
    try {
      const { data } = await axios.get(`${API_URL}/admin/support/tickets`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        withCredentials: true,
      });
      const list = data?.tickets || data?.data || data || [];
      setTickets(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Error fetching support tickets:", err);
      toast.error(
        err.response?.data?.message ||
          "Support tickets load karne mein masla aaya.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const closeTicketModal = useCallback(() => {
    if (savingReply) return;
    setSelectedTicket(null);
    setReplyText("");
  }, [savingReply]);

  useEffect(() => {
    if (!selectedTicket) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeTicketModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTicket, closeTicketModal]);

  const openTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setReplyText(ticket.adminReply || "");
    const currentStatus = String(ticket.status || "open").toLowerCase();
    setNextStatus(currentStatus === "open" ? "resolved" : currentStatus);
  };

  const handleSaveTicketUpdate = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const token = getToken();
    const ticketId = selectedTicket._id || selectedTicket.id;
    setSavingReply(true);

    try {
      const { data } = await axios.patch(
        `${API_URL}/admin/support/tickets/${ticketId}`,
        {
          status: nextStatus,
          adminReply: replyText.trim(),
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        },
      );

      const updated = data?.ticket || {
        ...selectedTicket,
        status: nextStatus,
        adminReply: replyText.trim(),
      };

      setTickets((prev) =>
        prev.map((t) => ((t._id || t.id) === ticketId ? updated : t)),
      );

      toast.success("Support ticket update ho gaya hai.");
      setSelectedTicket(null);
      setReplyText("");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Ticket update karne mein masla aaya.",
      );
    } finally {
      setSavingReply(false);
    }
  };

  const { openCount, inReviewCount, resolvedCount } = useMemo(() => {
    let open = 0;
    let inReview = 0;
    let resolved = 0;

    tickets.forEach((t) => {
      const s = String(t.status || "open").toLowerCase();
      if (s === "open") open += 1;
      else if (s === "in_review") inReview += 1;
      else if (s === "resolved" || s === "closed") resolved += 1;
    });

    return {
      openCount: open,
      inReviewCount: inReview,
      resolvedCount: resolved,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return tickets.filter((t) => {
      const s = String(t.status || "open").toLowerCase();
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "resolved"
          ? s === "resolved" || s === "closed"
          : s === statusFilter);

      if (!matchesStatus) return false;
      if (!q) return true;

      const u = getTicketUser(t);

      return (
        String(t.subject || "")
          .toLowerCase()
          .includes(q) ||
        String(t.message || "")
          .toLowerCase()
          .includes(q) ||
        String(t.category || "")
          .toLowerCase()
          .includes(q) ||
        String(u.name || "")
          .toLowerCase()
          .includes(q) ||
        String(u.email || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [tickets, statusFilter, searchQuery]);

  const modalUser = selectedTicket ? getTicketUser(selectedTicket) : null;

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition hover:text-brand-500"
            >
              <ArrowLeft size={14} />
              Back to Admin Overview
            </Link>

            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-500 dark:text-brand-400">
              <HelpCircle size={16} />
              SUPPORT DESK &amp; TICKETS
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Help &amp; Support Tickets
            </h1>

            <p className="mt-1.5 text-sm text-muted">
              Providers aur customers ki queries dekhein, reply karein, aur
              ticket status resolve karein.
            </p>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={fetchTickets}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs font-bold text-ink shadow-2xs transition hover:border-brand-500 hover:bg-surface-alt hover:text-brand-500 disabled:opacity-60"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
            Refresh Tickets
          </button>
        </section>

        {/* Filter Tabs & Search */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-colors lg:flex-row lg:items-center lg:p-5">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: `All (${tickets.length})` },
              { key: "open", label: `Open (${openCount})` },
              { key: "in_review", label: `In Review (${inReviewCount})` },
              { key: "resolved", label: `Resolved (${resolvedCount})` },
            ].map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-brand-500 text-white shadow-sm shadow-brand-600/20"
                      : "border border-line bg-surface-alt text-muted hover:border-brand-500/40 hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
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
              placeholder="Search subject, user, category..."
              className="w-full rounded-xl border border-line bg-surface-alt py-2.5 pl-10 pr-8 text-sm text-ink placeholder:text-muted transition focus:border-brand-500 focus:bg-surface focus:outline-none focus:ring-4 focus:ring-brand-500/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </section>

        {/* Tickets List */}
        <section>
          {isLoading ? (
            <div className="rounded-2xl border border-line bg-surface p-10 text-center text-sm text-muted">
              Loading support tickets...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-500 dark:text-brand-300">
                <MessageSquare size={22} />
              </div>
              <h2 className="mt-3 text-base font-bold text-ink">
                No support tickets found
              </h2>
              <p className="mt-1 text-sm text-muted">
                Abhi is filter mein koi support ticket maujood nahi hai.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredTickets.map((ticket) => {
                const id = ticket._id || ticket.id;
                const ticketUser = getTicketUser(ticket);
                const roleLabel = String(
                  ticket.role || ticketUser.role || "provider",
                ).toUpperCase();
                const createdLabel = ticket.createdAt
                  ? new Date(ticket.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "2-digit",
                      year: "numeric",
                    })
                  : "Recent";

                return (
                  <div
                    key={id}
                    className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:border-brand-500/50 hover:shadow-md hover:shadow-navy-950/5 dark:hover:shadow-navy-950/40"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-block rounded-lg border border-line bg-surface-alt px-2.5 py-0.5 text-[11px] font-bold text-muted">
                            {ticket.category || "General"} · {roleLabel}
                          </span>
                          <h3 className="mt-2 text-base font-bold text-ink">
                            {ticket.subject}
                          </h3>
                        </div>

                        <TicketStatusBadge status={ticket.status} />
                      </div>

                      {/* Ticket Message Box */}
                      <p className="mt-3 rounded-xl border border-line/60 bg-surface-alt p-3.5 text-xs leading-relaxed text-ink/90">
                        {ticket.message}
                      </p>

                      {/* Admin Reply Box */}
                      {ticket.adminReply && (
                        <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                          <span className="font-bold">Admin Reply: </span>
                          {ticket.adminReply}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                      <div className="space-y-0.5 text-xs text-muted">
                        <p className="flex items-center gap-1.5 font-semibold text-ink">
                          <User size={13} className="text-brand-500" />
                          {ticketUser.name}
                        </p>
                        <p className="flex items-center gap-1.5 text-[11px]">
                          {ticketUser.email && (
                            <>
                              <Mail size={12} />
                              <span>{ticketUser.email} ·</span>
                            </>
                          )}
                          <span>{createdLabel}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openTicketModal(ticket)}
                        className="cursor-pointer rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600"
                      >
                        {ticket.adminReply
                          ? "Edit Reply / Status"
                          : "Reply & Resolve"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Reply Modal */}
        {selectedTicket && (
          <div
            onClick={closeTicketModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-2xl shadow-navy-950/20 dark:shadow-navy-950/70"
            >
              <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-500 dark:text-brand-400">
                    {selectedTicket.category || "General"}
                  </span>
                  <h2 className="mt-1 text-lg font-extrabold text-ink">
                    {selectedTicket.subject}
                  </h2>
                  {modalUser && (
                    <p className="mt-1 text-xs text-muted">
                      From:{" "}
                      <span className="font-semibold text-ink">
                        {modalUser.name}
                      </span>
                      {modalUser.email ? ` (${modalUser.email})` : ""}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeTicketModal}
                  className="cursor-pointer rounded-lg p-1.5 text-muted transition hover:bg-surface-alt hover:text-ink"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-4 rounded-xl border border-line/60 bg-surface-alt p-3.5 text-xs leading-relaxed text-ink/90">
                {selectedTicket.message}
              </div>

              <form
                onSubmit={handleSaveTicketUpdate}
                className="mt-4 space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    Ticket Status
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                  >
                    <option value="open" className="bg-surface text-ink">
                      Open
                    </option>
                    <option value="in_review" className="bg-surface text-ink">
                      In Review
                    </option>
                    <option value="resolved" className="bg-surface text-ink">
                      Resolved
                    </option>
                    <option value="closed" className="bg-surface text-ink">
                      Closed
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-ink">
                    Admin Reply
                  </label>
                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="User ko apna response likhein..."
                    className="w-full rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15"
                  />
                  <p className="mt-1 text-right text-[11px] text-muted">
                    {replyText.length}/1000
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
                  <button
                    type="button"
                    onClick={closeTicketModal}
                    className="cursor-pointer rounded-xl border border-line bg-surface-alt px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-500/40 hover:text-brand-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingReply}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand-500 px-5 py-2 text-sm font-bold text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={14} />
                    {savingReply ? "Saving..." : "Save Update"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminSupport;
