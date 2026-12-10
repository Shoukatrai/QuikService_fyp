// src/services/socket.js
import { io } from "socket.io-client";

const DEFAULT_SOCKET_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

let socketInstance = null;
let activeToken = null;
let activeUrl = null;

export function getSocket(token, customUrl = DEFAULT_SOCKET_URL) {
  if (!token) return null;

  const targetUrl = (customUrl || DEFAULT_SOCKET_URL)
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  // Agar token ya server URL change ho to purana connection reset karein
  if (
    socketInstance &&
    (activeToken !== token || activeUrl !== targetUrl)
  ) {
    socketInstance.disconnect();
    socketInstance = null;
  }

  if (!socketInstance) {
    activeToken = token;
    activeUrl = targetUrl;

    socketInstance = io(targetUrl, {
      auth: { token },
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
  } else if (!socketInstance.connected) {
    socketInstance.auth = { token };
    socketInstance.connect();
  }

  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
    activeToken = null;
    activeUrl = null;
  }
}