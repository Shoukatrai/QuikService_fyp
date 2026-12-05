import React from "react";
import "./index.css";
import { Route, Routes } from "react-router-dom";
import {
  AdminCategories,
  AdminDashboard,
  AdminProviders,
  AdminVerification,
  BrowseServices,
  CustomerBookingDetails,
  Dashboard,
  ForgotPassword,
  GetStarted,
  Home,
  Login,
  Messages,
  MyBookings,
  MyReviews,
  ProviderActiveJobs,
  ProviderAvailability,
  ProviderBookings,
  ProviderEarnings,
  ProviderMyServices,
  ProviderReviews,
  ResetPassword,
  SellerDashboard,
  ServiceDetails,
  Settings,
  Signup,
} from "./pages";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastContainer } from "react-toastify";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

const App = () => {
  return (
    <div>
      <ThemeProvider>
        <Routes>
          {/* Open to Everyone */}
          <Route path="/" element={<Home />} />
          <Route path="/get-started" element={<GetStarted />} />

          {/* Guest Only Routes (Logged-in users yahan nahi ja sakte) */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>

          {/* Admin Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/providers" element={<AdminProviders />} />
            <Route path="/admin/verification" element={<AdminVerification />} />
          </Route>

          {/* Provider / Seller Routes */}
          <Route
            element={<ProtectedRoute allowedRoles={["provider", "seller"]} />}
          >
            <Route path="/provider/dashboard" element={<SellerDashboard />} />
            <Route path="/provider/services" element={<ProviderMyServices />} />
            <Route path="/provider/bookings" element={<ProviderBookings />} />
            <Route path="/provider/jobs" element={<ProviderActiveJobs />} />
            <Route path="/provider/earnings" element={<ProviderEarnings />} />
            <Route path="/provider/reviews" element={<ProviderReviews />} />
            <Route
              path="/provider/availability"
              element={<ProviderAvailability />}
            />
          </Route>

          {/* Customer Routes */}
          <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
            <Route path="/customer/dashboard" element={<Dashboard />} />
            <Route path="/customer/services" element={<BrowseServices />} />
            <Route path="/customer/bookings" element={<MyBookings />} />
            <Route path="/customer/messages" element={<Messages />} />
            <Route path="/customer/reviews" element={<MyReviews />} />
            <Route path="/customer/settings" element={<Settings />} />
            <Route path="/customer/services/:id" element={<ServiceDetails />} />
            <Route path="/customer/bookings/:id" element={<CustomerBookingDetails />} />
          </Route>
        </Routes>
      </ThemeProvider>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </div>
  );
};

export default App;
