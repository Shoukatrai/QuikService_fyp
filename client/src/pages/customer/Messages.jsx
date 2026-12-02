
import { useMemo, useState } from "react";
import {
  Search,
  Send,
  Paperclip,
  ArrowLeft,
  MoreVertical,
  Phone,
  Video,
  MessageCircle,
  CheckCheck,
} from "lucide-react";

import CustomerLayout from "../../components/customer/CustomerLayout";

const initialChats = [
  {
    id: 1,
    name: "Ali Services",
    service: "Home Cleaning",
    avatar: "https://i.pravatar.cc/100?img=12",
    online: true,
    unread: 2,
    messages: [
      {
        id: 1,
        text: "Assalam o Alaikum! Your cleaning booking is confirmed.",
        time: "10:30 AM",
        sender: "provider",
      },
      {
        id: 2,
        text: "Thank you! What time will you arrive?",
        time: "10:35 AM",
        sender: "customer",
      },
      {
        id: 3,
        text: "We will arrive around 10 AM tomorrow.",
        time: "10:38 AM",
        sender: "provider",
      },
    ],
  },
  {
    id: 2,
    name: "Cool Care Experts",
    service: "AC Repair",
    avatar: "https://i.pravatar.cc/100?img=33",
    online: false,
    unread: 0,
    messages: [
      {
        id: 1,
        text: "Your AC repair request has been received.",
        time: "Yesterday",
        sender: "provider",
      },
      {
        id: 2,
        text: "Please bring the required spare parts.",
        time: "Yesterday",
        sender: "customer",
      },
    ],
  },
  {
    id: 3,
    name: "Ahmed Plumbing",
    service: "Plumbing Service",
    avatar: "https://i.pravatar.cc/100?img=11",
    online: true,
    unread: 1,
    messages: [
      {
        id: 1,
        text: "Can you share your exact location?",
        time: "09:15 AM",
        sender: "provider",
      },
    ],
  },
  {
    id: 4,
    name: "Power Fix",
    service: "Electrical Repair",
    avatar: "https://i.pravatar.cc/100?img=68",
    online: false,
    unread: 0,
    messages: [
      {
        id: 1,
        text: "Thank you for choosing our service!",
        time: "Monday",
        sender: "provider",
      },
    ],
  },
];

const Messages = () => {
  const [chats, setChats] = useState(initialChats);
  const [activeChat, setActiveChat] = useState(1);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [showChat, setShowChat] = useState(false);

  const selectedChat = chats.find((chat) => chat.id === activeChat);

  const filteredChats = useMemo(() => {
    return chats.filter((chat) =>
      `${chat.name} ${chat.service}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [chats, search]);

  const openChat = (chat) => {
    setActiveChat(chat.id);
    setShowChat(true);

    setChats((prev) =>
      prev.map((item) =>
        item.id === chat.id ? { ...item, unread: 0 } : item
      )
    );
  };

  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedChat) return;

    const newMessage = {
      id: Date.now(),
      text: message.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      sender: "customer",
    };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat
          ? {
              ...chat,
              messages: [...chat.messages, newMessage],
            }
          : chat
      )
    );

    setMessage("");
  };

  return (
    <CustomerLayout>
      <div className="min-h-screen bg-slate-50 px-3 py-5 sm:px-6 sm:py-7">
        <div className="mx-auto max-w-7xl">

          {/* Page Header */}
          <div className="mb-6">
            <p className="mb-1 text-sm font-semibold text-brand-600">
              CUSTOMER DASHBOARD
            </p>

            <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
              Messages
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Chat with your service providers and manage conversations.
            </p>
          </div>

          {/* Chat Container */}
          <div className="grid h-[calc(100dvh-190px)] min-h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[340px_1fr]">

            {/* Conversations Sidebar */}
            <aside
              className={`${
                showChat ? "hidden lg:flex" : "flex"
              } min-h-0 flex-col border-r border-slate-100`}
            >
              <div className="border-b border-slate-100 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-bold text-ink-900">
                    Conversations
                  </h2>

                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                    {chats.reduce((sum, chat) => sum + chat.unread, 0)} unread
                  </span>
                </div>

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    placeholder="Search conversations..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {filteredChats.length > 0 ? (
                  filteredChats.map((chat) => {
                    const lastMessage =
                      chat.messages[chat.messages.length - 1];

                    return (
                      <button
                        key={chat.id}
                        onClick={() => openChat(chat)}
                        className={`flex w-full items-center gap-3 border-b border-slate-50 p-4 text-left transition hover:bg-brand-50/50 ${
                          activeChat === chat.id
                            ? "bg-brand-50"
                            : "bg-white"
                        }`}
                      >
                        <div className="relative shrink-0">
                          <img
                            src={chat.avatar}
                            alt={chat.name}
                            className="h-12 w-12 rounded-full object-cover"
                          />

                          {chat.online && (
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-sm font-bold text-ink-900">
                              {chat.name}
                            </h3>

                            <span className="shrink-0 text-[10px] text-slate-400">
                              {lastMessage?.time}
                            </span>
                          </div>

                          <p className="mt-0.5 text-xs font-medium text-brand-600">
                            {chat.service}
                          </p>

                          <div className="mt-1 flex items-center justify-between gap-2">
                            <p className="truncate text-xs text-slate-500">
                              {lastMessage?.text}
                            </p>

                            {chat.unread > 0 && (
                              <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                                {chat.unread}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-6 text-center text-sm text-slate-500">
                    No conversations found.
                  </div>
                )}
              </div>
            </aside>

            {/* Chat Window */}
            <section
              className={`${
                showChat ? "flex" : "hidden lg:flex"
              } min-h-0 min-w-0 flex-col`}
            >
              {selectedChat ? (
                <>
                  {/* Chat Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <button
                        onClick={() => setShowChat(false)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                        aria-label="Back to conversations"
                      >
                        <ArrowLeft size={20} />
                      </button>

                      <div className="relative shrink-0">
                        <img
                          src={selectedChat.avatar}
                          alt={selectedChat.name}
                          className="h-10 w-10 rounded-full object-cover"
                        />

                        {selectedChat.online && (
                          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-ink-900 sm:text-base">
                          {selectedChat.name}
                        </h3>

                        <p className="text-xs text-slate-500">
                          {selectedChat.online ? "Online" : "Offline"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 text-slate-500">
                      <button
                        aria-label="Call provider"
                        className="rounded-lg p-2 hover:bg-slate-100"
                      >
                        <Phone size={18} />
                      </button>

                      <button
                        aria-label="Video call"
                        className="rounded-lg p-2 hover:bg-slate-100"
                      >
                        <Video size={18} />
                      </button>

                      <button
                        aria-label="More options"
                        className="rounded-lg p-2 hover:bg-slate-100"
                      >
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Service Info */}
                  <div className="border-b border-slate-100 bg-brand-50/50 px-4 py-2.5 sm:px-5">
                    <p className="text-xs text-slate-600">
                      Booking conversation:
                      <span className="ml-1 font-semibold text-brand-700">
                        {selectedChat.service}
                      </span>
                    </p>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 p-4 sm:p-6">
                    {selectedChat.messages.map((msg) => {
                      const isCustomer = msg.sender === "customer";

                      return (
                        <div
                          key={msg.id}
                          className={`flex ${
                            isCustomer ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[70%] ${
                              isCustomer
                                ? "rounded-br-sm bg-brand-600 text-white"
                                : "rounded-bl-sm border border-slate-100 bg-white text-slate-700"
                            }`}
                          >
                            <p className="break-words text-sm leading-relaxed">
                              {msg.text}
                            </p>

                            <div
                              className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${
                                isCustomer
                                  ? "text-brand-100"
                                  : "text-slate-400"
                              }`}
                            >
                              {msg.time}

                              {isCustomer && <CheckCheck size={13} />}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Message Input */}
                  <form
                    onSubmit={sendMessage}
                    className="flex items-center gap-2 border-t border-slate-100 bg-white p-3 sm:p-4"
                  >
                    <button
                      type="button"
                      aria-label="Attach file"
                      className="shrink-0 rounded-xl p-2.5 text-slate-400 transition hover:bg-slate-100 hover:text-brand-600"
                    >
                      <Paperclip size={20} />
                    </button>

                    <input
                      type="text"
                      placeholder="Type your message..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100"
                    />

                    <button
                      type="submit"
                      disabled={!message.trim()}
                      className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-3 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5"
                    >
                      <Send size={17} />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                    <MessageCircle size={30} />
                  </div>

                  <h3 className="text-lg font-bold text-ink-900">
                    Select a conversation
                  </h3>

                  <p className="mt-2 max-w-xs text-sm text-slate-500">
                    Choose a service provider from your conversations to start chatting.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Messages;
