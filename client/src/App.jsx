import React from "react";
import "./index.css";
import { Route, Routes } from "react-router-dom";
import {
  AdminDashboard,
  BrowseServices,
  Dashboard,
  GetStarted,
  Home,
  Login,
  Messages,
  MyBookings,
  MyReviews,
  SellerDashboard,
  Settings,
  Signup,
} from "./pages";
import { ThemeProvider } from "./context/ThemeContext";
const App = () => {
  return (
    <div>
      <ThemeProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/get-started" element={<GetStarted />} />
          <Route path="/customer/dashboard" element={<Dashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/customer/services" element={<BrowseServices />} />
          <Route path="/customer/bookings" element={<MyBookings />} />
          <Route path="/customer/messages" element={<Messages />} />
          <Route path="/customer/reviews" element={<MyReviews />} />
          <Route path="/customer/settings" element={<Settings />} />
        </Routes>
      </ThemeProvider>
    </div>
  );
};

export default App;
