import React, { useEffect } from "react";
import "./index.css";
import { Route, Routes } from "react-router-dom";
import {
  AdminCategories,
  AdminDashboard,
  AdminProfile,
  AdminProviders,
  AdminSettings,
  AdminSupport,
  AdminVerification,
  BrowseServices,
  CustomerBookingDetails,
  CustomerProfile,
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
  ProviderMessages,
  ProviderMyServices,
  ProviderProfile,
  ProviderReviews,
  ProviderSettings,
  ProviderSupport,
  ProviderVerification,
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
import { useDispatch } from "react-redux";
import Cookies from "js-cookie";
import axios from "axios";
import { setUser } from "./redux/slices/userSlice";
const App = () => {
  const API_URL = (
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"
  ).replace(/\/+$/, "");
  const dispatch = useDispatch();
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const token = Cookies.get("token");
      if (!token) return;

      try {
        const { data } = await axios.get(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });

        if (data?.user) {
          dispatch(setUser(data.user));
        }
      } catch (error) {
        if (error.response?.status === 401) {
          dispatch(logoutUser());
        } else {
          console.error("App getMe error:", error);
        }
      }
    };

    fetchCurrentUser();
  }, [dispatch]);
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
            <Route path="/admin/support" element={<AdminSupport />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/providers" element={<AdminProviders />} />
            <Route path="/admin/verification" element={<AdminVerification />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
            <Route path="/admin/profile" element={<AdminProfile />} />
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
            <Route path="/provider/messages" element={<ProviderMessages />} />
            <Route
              path="/provider/verification"
              element={<ProviderVerification />}
            />
            <Route path="/provider/profile" element={<ProviderProfile />} />
            <Route path="/provider/settings" element={<ProviderSettings />} />
            <Route path="/provider/support" element={<ProviderSupport />} />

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
            <Route path="/customer/profile" element={<CustomerProfile />} />
            <Route
              path="/customer/bookings/:id"
              element={<CustomerBookingDetails />}
            />
          </Route>
        </Routes>
      </ThemeProvider>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />
    </div>
  );
};

export default App;
