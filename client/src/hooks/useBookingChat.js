import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "../services/socket.js";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

function getAuthToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

export function useBookingChat({ bookingId, enabled = true }) {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  const socketRef = useRef(null);

  // 1. Load conversation & existing messages via REST
  const loadChat = useCallback(async () => {
    if (!bookingId || !enabled) return;

    const token = getAuthToken();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/api/chat/booking/${bookingId}`, {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load booking chat");
      }

      setConversation(data.conversation || null);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch (err) {
      setError(err.message || "Unable to open chat");
    } finally {
      setLoading(false);
    }
  }, [bookingId, enabled]);

  // 2. Join booking socket room & listen for real-time messages
  useEffect(() => {
    if (!bookingId || !enabled) return;

    loadChat();

    const token = getAuthToken();
    const socket = getSocket(token);
    socketRef.current = socket;

    if (!socket) return;

    const onConnect = () => {
      setConnected(true);
      socket.emit("join_booking", { bookingId }, (ack) => {
        if (ack?.conversation) {
          setConversation(ack.conversation);
        }
        if (ack && ack.success === false) {
          setError(ack.message || "Failed to join chat room");
        }
      });
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onReceiveMessage = (incomingMsg) => {
      const msgBookingId = String(incomingMsg?.bookingId || "");
      if (msgBookingId && msgBookingId !== String(bookingId)) return;

      setMessages((prev) => {
        const exists = prev.some((m) => String(m._id) === String(incomingMsg._id));
        if (exists) return prev;
        return [...prev, incomingMsg];
      });

      setConversation((prev) =>
        prev
          ? {
              ...prev,
              lastMessage: {
                text: incomingMsg.text,
                senderId: incomingMsg.senderId?._id || incomingMsg.senderId,
                sentAt: incomingMsg.createdAt,
              },
            }
          : prev
      );
    };

    if (socket.connected) {
      onConnect();
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("receive_message", onReceiveMessage);

    return () => {
      socket.emit("leave_booking", { bookingId });
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("receive_message", onReceiveMessage);
    };
  }, [bookingId, enabled, loadChat]);

  // 3. Send message via Socket (with REST fallback)
  const sendMessage = useCallback(
    async (text) => {
      const cleanText = typeof text === "string" ? text.trim() : "";
      if (!cleanText || !bookingId) return { success: false };

      setSending(true);
      setError("");

      const socket = socketRef.current;

      try {
        if (socket && socket.connected) {
          const ack = await new Promise((resolve) => {
            socket.emit("send_message", { bookingId, text: cleanText }, (res) => {
              resolve(res || { success: false, message: "No response from server" });
            });
          });

          if (!ack.success) {
            throw new Error(ack.message || "Failed to send message");
          }

          if (ack.conversation) {
            setConversation(ack.conversation);
          }

          return { success: true, message: ack.message };
        }

        // REST fallback if socket is not connected
        const token = getAuthToken();
        const res = await fetch(
          `${API_BASE}/api/chat/booking/${bookingId}/messages`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            credentials: "include",
            body: JSON.stringify({ text: cleanText }),
          }
        );

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Failed to send message");
        }

        if (data.message) {
          setMessages((prev) => {
            const exists = prev.some(
              (m) => String(m._id) === String(data.message._id)
            );
            return exists ? prev : [...prev, data.message];
          });
        }
        if (data.conversation) {
          setConversation(data.conversation);
        }

        return { success: true, message: data.message };
      } catch (err) {
        const msg = err.message || "Could not send message";
        setError(msg);
        return { success: false, message: msg };
      } finally {
        setSending(false);
      }
    },
    [bookingId]
  );

  return {
    conversation,
    messages,
    loading,
    sending,
    error,
    connected,
    sendMessage,
    reloadChat: loadChat,
  };
}