import Cookies from "js-cookie";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export async function handleSignOut(
  navigate,
  { socket = null, redirectTo = "/login", callApi = false } = {},
) {
  const token = Cookies.get("token");

  if (callApi && token) {
    try {
      await axios.post(
        `${API_URL}/auth/logout`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        },
      );
    } catch {}
  }

  if (socket && typeof socket.disconnect === "function") {
    socket.disconnect();
  }

  Cookies.remove("token", { path: "/" });
  Cookies.remove("user", { path: "/" });
  Cookies.remove("role", { path: "/" });

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");

  toast.info("Signed out successfully.");

  if (typeof navigate === "function") {
    navigate(redirectTo, { replace: true });
  } else {
    window.location.replace(redirectTo);
  }
}
