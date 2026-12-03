import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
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

export default function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation();
  const token = Cookies.get("token");
  const user = getCurrentUser();

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Role check karein
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}