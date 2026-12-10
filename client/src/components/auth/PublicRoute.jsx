import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Cookies from "js-cookie";

function getRoleHomePath(role) {
  const normalizedRole = String(role || "")
    .trim()
    .toLowerCase();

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

export default function PublicRoute() {
  const token = Cookies.get("token");
  const user = useSelector((state) => state.user?.user ?? null);
  const loading = useSelector((state) => Boolean(state.user?.loading));

  if (loading) {
    return null;
  }

  if (token && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}