import Cookies from "js-cookie";
import { toast } from "react-toastify";
import store from "../redux/store";
import { logoutUser } from "../redux/slices/userSlice";

export function handleSignOut(
  navigate,
  { socket = null, redirectTo = "/login" } = {},
) {
  if (socket && typeof socket.disconnect === "function") {
    try {
      socket.disconnect();
    } catch {
    }
  }

  Cookies.remove("token", { path: "/" });
  Cookies.remove("token");


  store.dispatch(logoutUser());

  toast.info("Signed out successfully.");

  if (typeof navigate === "function") {
    navigate(redirectTo, { replace: true });
  } else {
    window.location.replace(redirectTo);
  }
}
