import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  X,
  Send,
  MessageSquare,
  CheckCheck,
  ShieldCheck,
  Search,
} from "lucide-react";
import { toast } from "react-toastify";

export default function MessageSidebar({
  isOpen,
  onClose,
  conversations = [],
  activeBookingId,
  onSelectConversation,
  messages = [],
  currentUserId,
  onSendMessage,
}) {
  const bottomRef = useRef(null);
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { text: "" },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeBookingId]);

  if (!isOpen) return null;

  const activeConv = conversations.find((c) => c.bookingId === activeBookingId);

  const handleSend = async ({ text }) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!activeBookingId) {
      toast.error("Please select a booking conversation first");
      return;
    }

    try {
      await onSendMessage?.({ bookingId: activeBookingId, text: trimmed });
      reset();
    } catch {
      toast.error("Message could not be sent");
    }
  };

  return (
    <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-surface shadow-2xl shadow-navy-950/20 transition-colors dark:shadow-navy-950/70">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-brand-500/15 p-2 text-brand-600 dark:text-brand-300">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Booking Messages</h2>
            <p className="text-xs text-muted">
              {activeConv
                ? `${activeConv.participantName} • ${activeConv.serviceName}`
                : "Select a job chat"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close messages sidebar"
          className="rounded-xl border border-line bg-surface-alt p-2 text-muted transition hover:border-brand-500 hover:text-ink cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Conversation Switcher Strip */}
      <div className="border-b border-line bg-page/60 px-3 py-2.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {conversations.length === 0 ? (
            <div className="flex w-full items-center gap-2 rounded-xl border border-line bg-surface-alt px-3 py-2 text-xs text-muted">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted" />
              <span>No active booking chats yet.</span>
            </div>
          ) : (
            conversations.map((conv) => {
              const isSelected = conv.bookingId === activeBookingId;
              return (
                <button
                  key={conv.bookingId}
                  type="button"
                  onClick={() => onSelectConversation?.(conv.bookingId)}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                    isSelected
                      ? "border-brand-500 bg-brand-500/15 text-ink"
                      : "border-line bg-surface-alt text-muted hover:border-brand-500/40 hover:text-ink"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="max-w-[110px] truncate text-xs font-semibold text-ink">
                      {conv.participantName}
                    </span>
                    {conv.isVerifiedProvider && (
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {conv.unreadCount > 0 && (
                      <span className="rounded-full bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="max-w-[140px] truncate text-[11px] text-muted">
                    {conv.serviceName} • {conv.status}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-page p-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="mb-3 rounded-2xl bg-brand-500/15 p-3 text-brand-600 dark:text-brand-300">
              <MessageSquare className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-ink">
              No messages in this thread
            </p>
            <p className="mt-1 text-xs text-muted">
              Coordinate arrival time, service details, or updates directly
              here.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div
                key={msg._id || msg.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl border px-3.5 py-2.5 text-sm ${
                    isMine
                      ? "rounded-br-sm border-brand-500 bg-brand-500 text-white shadow-sm shadow-brand-600/20"
                      : "rounded-bl-sm border-line bg-surface text-ink"
                  }`}
                >
                  <p className="break-words leading-relaxed">{msg.text}</p>
                </div>

                <div className="mt-1 flex items-center gap-1.5 px-1 text-[11px] text-muted">
                  <span>{msg.timeLabel || ""}</span>
                  {isMine && msg.readAt && (
                    <CheckCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer Form */}
      <form
        onSubmit={handleSubmit(handleSend)}
        className="flex items-center gap-2 border-t border-line bg-surface p-3"
      >
        <input
          type="text"
          autoComplete="off"
          placeholder={
            activeBookingId ? "Write a message..." : "Select a booking first..."
          }
          disabled={!activeBookingId}
          {...register("text")}
          className="flex-1 rounded-xl border border-line bg-surface-alt px-3.5 py-2.5 text-sm text-ink placeholder:text-muted transition focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-500/15 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!activeBookingId}
          aria-label="Send message"
          className="rounded-xl bg-brand-500 p-2.5 text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
}
