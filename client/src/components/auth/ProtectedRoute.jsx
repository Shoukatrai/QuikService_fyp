import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

function getRoleHomePath(role) {
  const normalizedRole = String(role || "").trim().toLowerCase();

  switch (normalizedRole) {
    case "admin":
      return "/admin/dashboard";
    case "provider":
      return "/provider/dashboard";
    case "customer":
      return "/customer/dashboard";
    default:
      return "/";
  }
}

export default function ProtectedRoute({ allowedRoles = [] }) {
  const location = useLocation();
  const token = Cookies.get("token");
  const user = useSelector((state) => state.user?.user ?? null);
  const loading = useSelector((state) => Boolean(state.user?.loading));

  if (loading) {
    return null;
  }

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0) {
    const userRole = String(user.role || "").trim().toLowerCase();
    const allowed = allowedRoles.map((r) => String(r).trim().toLowerCase());

    if (!allowed.includes(userRole)) {
      return <Navigate to={getRoleHomePath(user.role)} replace />;
    }
  }

  return <Outlet />;
}