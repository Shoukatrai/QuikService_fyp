import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import Cookies from "js-cookie";
import { Send, ArrowLeft, MessageCircle } from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";
import { getSocket } from "../../services/socket";

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const API_URL = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;
const SOCKET_URL = API_BASE.replace(/\/api$/, "");

function getAuthToken() {
  return (
    Cookies.get("token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

function formatTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitials(name = "U") {
  return String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getAvatarSrc(person) {
  if (!person || typeof person !== "object") return "";
  return (
    person.avatar || person.profileImage || person.image || person.photo || ""
  );
}

async function requestNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (Notification.permission === "default") {
    return await Notification.requestPermission();
  }
  return Notification.permission;
}

function triggerBrowserNotification({ title, body, icon, tag, onClick }) {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return;
  }
  if (Notification.permission !== "granted") {
    return;
  }

  const notification = new Notification(title || "New Message", {
    body: body || "You received a new message",
    icon: icon || undefined,
    tag: tag || undefined,
  });

  notification.onclick = () => {
    window.focus();
    onClick?.();
    notification.close();
  };
}

// Logged-in user ke opposite participant (provider ya customer) ko resolve karna
function resolveOpponent(conv, currentUserId, currentRole) {
  if (conv?.opponent && typeof conv.opponent === "object") {
    return {
      name: conv.opponent.name || "User",
      email: conv.opponent.email || "",
      avatar: getAvatarSrc(conv.opponent),
    };
  }

  const customer =
    typeof conv?.customerId === "object" && conv.customerId !== null
      ? conv.customerId
      : conv?.customer || null;
  const provider =
    typeof conv?.providerId === "object" && conv.providerId !== null
      ? conv.providerId
      : conv?.provider || null;

  const customerId = String(
    customer?._id || customer?.id || conv?.customerId || "",
  );
  const providerId = String(
    provider?._id || provider?.id || conv?.providerId || "",
  );

  let opponent = null;

  if (currentUserId && customerId === currentUserId) {
    opponent = provider;
  } else if (currentUserId && providerId === currentUserId) {
    opponent = customer;
  } else if (String(currentRole).toLowerCase() === "provider") {
    opponent = customer;
  } else {
    opponent = provider || customer;
  }

  const name =
    opponent?.name ||
    conv?.opponentName ||
    conv?.providerName ||
    conv?.customerName ||
    "User";
  const email =
    opponent?.email ||
    conv?.opponentEmail ||
    conv?.providerEmail ||
    conv?.customerEmail ||
    "";
  const avatar = getAvatarSrc(opponent) || conv?.opponentAvatar || "";

  return { name, email, avatar };
}

export default function Messages({ currentUser = null }) {
  const reduxUser = useSelector((state) => state?.user?.user);
  const activeUser = currentUser || reduxUser;

  const [conversations, setConversations] = useState([]);
  const [activeBookingId, setActiveBookingId] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const activeBookingIdRef = useRef("");
  activeBookingIdRef.current = activeBookingId;

  const currentUserId = String(
    activeUser?._id || activeUser?.id || localStorage.getItem("userId") || "",
  );
  const currentRole = String(
    activeUser?.role || localStorage.getItem("role") || "customer",
  );

  useEffect(() => {
    requestNotificationPermission().catch(() => {});
  }, []);

  // DB ke conversations collection se user ki sari chats load karna
  const loadConversations = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setLoadingList(false);
      return;
    }

    setLoadingList(true);
    try {
      const res = await axios.get(`${API_URL}/chat/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const rawList = Array.isArray(res.data?.conversations)
        ? res.data.conversations
        : Array.isArray(res.data)
          ? res.data
          : [];

      const items = rawList
        .map((conv) => {
          const bookingId = String(
            conv.bookingId?._id || conv.bookingId || conv._id || "",
          );
          if (!bookingId) return null;

          const opponent = resolveOpponent(conv, currentUserId, currentRole);

          return {
            bookingId,
            name: opponent.name,
            email: opponent.email,
            avatar: opponent.avatar,
            lastMessage: conv.lastMessage?.text || "Tap to open chat",
            lastTime: conv.lastMessage?.sentAt || conv.updatedAt || "",
          };
        })
        .filter(Boolean);

      setConversations(items);
      if (items.length > 0 && !activeBookingIdRef.current) {
        setActiveBookingId(items[0].bookingId);
      }
    } catch (err) {
      console.error("Error loading conversations:", err);
    } finally {
      setLoadingList(false);
    }
  }, [currentUserId, currentRole]);

  // Selected conversation ke messages load karna
  const loadMessages = useCallback(async (bookingId) => {
    if (!bookingId) return;
    const token = getAuthToken();
    if (!token) return;

    setLoadingChat(true);
    try {
      const res = await axios.get(`${API_URL}/chat/booking/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(Array.isArray(res.data?.messages) ? res.data.messages : []);
    } catch (err) {
      console.error("Error loading messages:", err);
      setMessages([]);
    } finally {
      setLoadingChat(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Active conversation change par messages fetch + socket room join
  useEffect(() => {
    if (!activeBookingId) return;
    loadMessages(activeBookingId);

    const token = getAuthToken();
    const socket = getSocket(token, SOCKET_URL);
    if (!socket) return;

    socket.emit("join_booking", { bookingId: activeBookingId });
    return () => {
      socket.emit("leave_booking", { bookingId: activeBookingId });
    };
  }, [activeBookingId, loadMessages]);

  // Real-time incoming messages + browser notification
  useEffect(() => {
    const token = getAuthToken();
    const socket = getSocket(token, SOCKET_URL);
    if (!socket) return;

    const onReceive = (msg) => {
      const msgBookingId = String(msg?.bookingId || "");
      if (!msgBookingId) return;

      const senderId = String(
        typeof msg.senderId === "object"
          ? msg.senderId?._id || ""
          : msg.senderId || "",
      );
      const isFromMe =
        Boolean(currentUserId && currentUserId === senderId) ||
        (!currentUserId && msg.senderRole === currentRole);
      const isCurrentChat = msgBookingId === String(activeBookingIdRef.current);

      if (isCurrentChat) {
        setMessages((prev) => {
          const exists = prev.some((m) => String(m._id) === String(msg._id));
          return exists ? prev : [...prev, msg];
        });
      }

      setConversations((prev) => {
        const matched = prev.find((c) => c.bookingId === msgBookingId);

        if (!isFromMe && (!isCurrentChat || document.hidden)) {
          triggerBrowserNotification({
            title: matched?.name || "New Message",
            body: msg.text || "You received a new message",
            icon: matched?.avatar || "",
            tag: `customer-chat-${msgBookingId}`,
            onClick: () => {
              setActiveBookingId(msgBookingId);
              setMobileChatOpen(true);
            },
          });
        }

        return prev.map((c) =>
          c.bookingId === msgBookingId
            ? {
                ...c,
                lastMessage: msg.text,
                lastTime: msg.createdAt || new Date().toISOString(),
              }
            : c,
        );
      });
    };

    socket.on("receive_message", onReceive);
    return () => socket.off("receive_message", onReceive);
  }, [currentUserId, currentRole]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loadingChat]);

  const handleSelectConversation = (bookingId) => {
    setActiveBookingId(bookingId);
    setMobileChatOpen(true);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || !activeBookingId || sending) return;

    setSending(true);
    const token = getAuthToken();
    const socket = getSocket(token, SOCKET_URL);

    try {
      let savedMessage = null;

      if (socket && socket.connected) {
        const ack = await new Promise((resolve) => {
          socket.emit(
            "send_message",
            { bookingId: activeBookingId, text: clean },
            (res) => resolve(res || {}),
          );
        });
        if (!ack.success) {
          throw new Error(ack.message || "Failed to send");
        }
        savedMessage = ack.message;
      } else {
        const res = await axios.post(
          `${API_URL}/chat/booking/${activeBookingId}/messages`,
          { text: clean },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        savedMessage = res.data?.message;
      }

      if (savedMessage) {
        setMessages((prev) => {
          const exists = prev.some(
            (m) => String(m._id) === String(savedMessage._id),
          );
          return exists ? prev : [...prev, savedMessage];
        });
      }

      setConversations((prev) =>
        prev.map((c) =>
          c.bookingId === activeBookingId
            ? {
                ...c,
                lastMessage: clean,
                lastTime: savedMessage?.createdAt || new Date().toISOString(),
              }
            : c,
        ),
      );

      setText("");
    } catch (err) {
      console.error("Send message failed:", err);
    } finally {
      setSending(false);
    }
  };

  const activeChat =
    conversations.find((c) => c.bookingId === String(activeBookingId)) || null;

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-page px-3 py-4 text-ink transition-colors sm:px-6 sm:py-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid h-[calc(100dvh-110px)] min-h-[500px] overflow-hidden rounded-3xl border border-line bg-surface shadow-xl shadow-navy-950/10 lg:grid-cols-[340px_1fr] dark:shadow-navy-950/60">
            {/* User Conversations List */}
            <aside
              className={`${
                mobileChatOpen ? "hidden lg:flex" : "flex"
              } min-h-0 flex-col border-r border-line bg-surface`}
            >
              <div className="border-b border-line p-4">
                <h2 className="text-base font-bold text-ink">Messages</h2>
              </div>

              <div className="flex-1 divide-y divide-line overflow-y-auto">
                {loadingList ? (
                  <p className="p-6 text-center text-sm text-muted">
                    Loading...
                  </p>
                ) : conversations.length > 0 ? (
                  conversations.map((chat) => {
                    const selected = chat.bookingId === String(activeBookingId);
                    return (
                      <button
                        key={chat.bookingId}
                        type="button"
                        onClick={() => handleSelectConversation(chat.bookingId)}
                        className={`flex w-full cursor-pointer items-center gap-3 p-4 text-left transition ${
                          selected
                            ? "bg-brand-500/15"
                            : "bg-surface hover:bg-surface-alt"
                        }`}
                      >
                        {chat.avatar ? (
                          <img
                            src={chat.avatar}
                            alt={chat.name}
                            className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-line"
                          />
                        ) : (
                          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-extrabold text-white">
                            {getInitials(chat.name)}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-bold text-ink">
                              {chat.name}
                            </h3>
                            {chat.lastTime && (
                              <span className="shrink-0 text-[10px] text-muted">
                                {formatTime(chat.lastTime)}
                              </span>
                            )}
                          </div>
                          {chat.email && (
                            <p className="truncate text-xs text-muted">
                              {chat.email}
                            </p>
                          )}
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {chat.lastMessage}
                          </p>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <p className="p-6 text-center text-sm text-muted">
                    No conversations yet.
                  </p>
                )}
              </div>
            </aside>

            {/* Chat Box */}
            <section
              className={`${
                mobileChatOpen ? "flex" : "hidden lg:flex"
              } min-h-0 min-w-0 flex-col bg-surface`}
            >
              {activeChat ? (
                <>
                  {/* Header */}
                  <div className="flex items-center gap-3 border-b border-line bg-surface-alt px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setMobileChatOpen(false)}
                      aria-label="Back"
                      className="cursor-pointer rounded-xl border border-line bg-surface p-2 text-muted hover:text-ink lg:hidden"
                    >
                      <ArrowLeft size={18} />
                    </button>

                    {activeChat.avatar ? (
                      <img
                        src={activeChat.avatar}
                        alt={activeChat.name}
                        className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-line"
                      />
                    ) : (
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-extrabold text-white">
                        {getInitials(activeChat.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-ink">
                        {activeChat.name}
                      </h3>
                      {activeChat.email && (
                        <p className="truncate text-xs text-muted">
                          {activeChat.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 space-y-3 overflow-y-auto bg-page p-4 sm:p-6">
                    {loadingChat ? (
                      <p className="py-10 text-center text-sm text-muted">
                        Loading messages...
                      </p>
                    ) : messages.length > 0 ? (
                      messages.map((msg, i) => {
                        const senderId = String(
                          typeof msg.senderId === "object"
                            ? msg.senderId?._id || ""
                            : msg.senderId || "",
                        );
                        const isMine =
                          Boolean(
                            currentUserId && currentUserId === senderId,
                          ) ||
                          (!currentUserId && msg.senderRole === currentRole);

                        return (
                          <div
                            key={msg._id || i}
                            className={`flex ${
                              isMine ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[82%] rounded-2xl px-4 py-2.5 sm:max-w-[68%] ${
                                isMine
                                  ? "rounded-br-sm bg-gradient-to-r from-brand-500 to-brand-400 text-white"
                                  : "rounded-bl-sm border border-line bg-surface text-ink"
                              }`}
                            >
                              <p className="break-words text-sm">{msg.text}</p>
                              {msg.createdAt && (
                                <span
                                  className={`mt-1 block text-right text-[10px] ${
                                    isMine ? "text-white/80" : "text-muted"
                                  }`}
                                >
                                  {formatTime(msg.createdAt)}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="py-10 text-center text-sm text-muted">
                        Start the conversation with {activeChat.name}.
                      </p>
                    )}
                    <div ref={bottomRef} />
                  </div>

                  {/* Input */}
                  <form
                    onSubmit={handleSend}
                    className="flex items-center gap-2 border-t border-line bg-surface p-3 sm:p-4"
                  >
                    <input
                      type="text"
                      placeholder="Write a message..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      disabled={sending}
                      className="min-w-0 flex-1 rounded-xl border border-line bg-surface-alt px-4 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition focus:border-brand-500 focus:bg-surface"
                    />
                    <button
                      type="submit"
                      disabled={!text.trim() || sending}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-400 px-4 py-2.5 text-sm font-bold text-white transition hover:from-brand-600 hover:to-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Send size={16} />
                      <span>Send</span>
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-500/30 bg-brand-500/15 text-brand-500 dark:text-brand-300">
                    <MessageCircle size={26} />
                  </div>
                  <p className="text-sm font-semibold text-ink">
                    Select a conversation to start chatting
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
}
