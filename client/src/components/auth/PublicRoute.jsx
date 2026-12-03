import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import Cookies from "js-cookie";

function getCurrentUser() {
  const rawUser =
    localStorage.getItem("user") || sessionStorage.getItem("user");
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser);
  } catch {
    return null;
  }
}

function getRoleHomePath(role) {
  switch (role) {
    case "admin":
      return "/admin/dashboard";
    case "provider":
    case "seller":
      return "/seller/dashboard";
    case "customer":
      return "/customer/dashboard";
    default:
      return "/";
  }
}

export default function PublicRoute() {
  const token = Cookies.get("token");
  const user = getCurrentUser();

  // Agar user pehle se logged in hai to uske dashboard par bhej dein
  if (token && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}