import { useEffect, useState, useCallback } from "react";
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
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";

const API_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

function getToken() {
  return Cookies.get("token") || localStorage.getItem("token") || "";
}

function TicketStatusBadge({ status }) {
  const s = String(status || "open").toLowerCase();

  if (s === "resolved" || s === "closed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 size={13} />
        {s === "closed" ? "Closed" : "Resolved"}
      </span>
    );
  }

  if (s === "in_review") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
        <Clock size={13} />
        In Review
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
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
      const list = data?.tickets || data || [];
      if (Array.isArray(list)) {
        setTickets(list);
      }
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

  const openTicketModal = (ticket) => {
    setSelectedTicket(ticket);
    setReplyText(ticket.adminReply || "");
    setNextStatus(
      ticket.status === "open" ? "resolved" : ticket.status || "resolved",
    );
  };

  const closeTicketModal = () => {
    if (savingReply) return;
    setSelectedTicket(null);
    setReplyText("");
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

  const filteredTickets = tickets.filter((t) => {
    const matchesStatus =
      statusFilter === "all" || String(t.status).toLowerCase() === statusFilter;
    if (!matchesStatus) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    const userName = t.user?.name || "";
    const userEmail = t.user?.email || "";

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
      userName.toLowerCase().includes(q) ||
      userEmail.toLowerCase().includes(q)
    );
  });

  const openCount = tickets.filter((t) => t.status === "open").length;
  const inReviewCount = tickets.filter((t) => t.status === "in_review").length;
  const resolvedCount = tickets.filter(
    (t) => t.status === "resolved" || t.status === "closed",
  ).length;

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-700"
            >
              <ArrowLeft size={14} />
              Back to Admin Overview
            </Link>

            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-600">
              <HelpCircle size={16} />
              SUPPORT DESK &amp; TICKETS
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Help &amp; Support Tickets
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Providers aur customers ki queries dekhein, reply karein, aur
              ticket status resolve karein.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchTickets}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
          >
            Refresh Tickets
          </button>
        </section>

        {/* Filter Tabs & Search */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:p-5">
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
              placeholder="Search subject, user, category..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* Tickets List */}
        <section>
          {isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading support tickets...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <MessageSquare size={22} />
              </div>
              <h2 className="mt-3 text-base font-bold text-ink-900">
                No support tickets found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Abhi is filter mein koi support ticket maujood nahi hai.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredTickets.map((ticket) => {
                const id = ticket._id || ticket.id;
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
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand-200 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                            {ticket.category || "General"} ·{" "}
                            {String(ticket.role || "provider").toUpperCase()}
                          </span>
                          <h3 className="mt-2 text-base font-bold text-ink-900">
                            {ticket.subject}
                          </h3>
                        </div>

                        <TicketStatusBadge status={ticket.status} />
                      </div>

                      <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                        {ticket.message}
                      </p>

                      {ticket.adminReply && (
                        <div className="mt-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2.5 text-xs text-emerald-900">
                          <span className="font-bold">Admin Reply: </span>
                          {ticket.adminReply}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <div className="space-y-0.5 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                          <User size={13} />
                          {ticket.user?.name || "Unknown User"}
                        </p>
                        {ticket.user?.email && (
                          <p className="flex items-center gap-1.5 text-[11px]">
                            <Mail size={12} />
                            {ticket.user.email} · {createdLabel}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openTicketModal(ticket)}
                        className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-700"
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
      </div>

      {/* Reply & Status Modal */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  {selectedTicket.category}
                </span>
                <h2 className="mt-1 text-lg font-extrabold text-ink-900">
                  {selectedTicket.subject}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeTicketModal}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
              {selectedTicket.message}
            </div>

            <form onSubmit={handleSaveTicketUpdate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Ticket Status
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white"
                >
                  <option value="open">Open</option>
                  <option value="in_review">In Review</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Admin Reply
                </label>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="User ko apna response likhein..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeTicketModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingReply}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
                >
                  <Send size={14} />
                  {savingReply ? "Saving..." : "Save Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminSupport;
