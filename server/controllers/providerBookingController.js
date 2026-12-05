import mongoose from "mongoose";
import Booking from "../models/Bookings.js";

const PROVIDER_TRANSITIONS = {
  pending: ["accepted", "rejected"],
  accepted: ["on_the_way", "in_progress", "cancelled"],
  on_the_way: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
};

export const getProviderBookings = async (req, res) => {
  try {
    const providerId = req.user?._id || req.user?.id;
    if (!providerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    const filter = { providerId };

    const bookings = await Booking.find(filter)
      .populate("customerId", "name email phone address avatar")
      .populate("serviceId", "title category subCategory price duration")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("getProviderBookings error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch provider bookings.",
    });
  }
};

export const updateBookingStatusByProvider = async (req, res) => {
  try {
    const providerId = req.user?._id || req.user?.id;
    if (!providerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please sign in again.",
      });
    }

    const { bookingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const nextStatus = String(req.body.status || "")
      .trim()
      .toLowerCase();
    const note = String(req.body.note || req.body.reason || "").trim();

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: "New status is required.",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (String(booking.providerId) !== String(providerId)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only update your own bookings.",
      });
    }

    const currentStatus = booking.status;
    if (currentStatus === nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Booking is already "${nextStatus}".`,
      });
    }

    const allowedNext = PROVIDER_TRANSITIONS[currentStatus] || [];
    if (!allowedNext.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from "${currentStatus}" to "${nextStatus}". Allowed: ${
          allowedNext.length ? allowedNext.join(", ") : "none (terminal state)"
        }.`,
      });
    }

    booking.status = nextStatus;

    if (Array.isArray(booking.statusHistory)) {
      booking.statusHistory.push({
        status: nextStatus,
        updatedBy: providerId,
        role: "provider",
        note: note || `Status updated to ${nextStatus} by provider`,
        timestamp: new Date(),
      });
    }

    if (nextStatus === "completed") {
      booking.completedAt = new Date();
    }

    if (nextStatus === "cancelled" || nextStatus === "rejected") {
      booking.cancellationReason =
        note || `Marked as ${nextStatus} by provider`;
    }

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate("customerId", "name email phone address")
      .populate("serviceId", "title category subCategory price duration");

    // const io = req.app?.get("io");
    // if (io) {
    //   io.to(String(booking.customerId)).emit("booking:statusUpdated", {
    //     bookingId: booking._id,
    //     status: booking.status,
    //     booking: populatedBooking,
    //   });
    //   io.to(`booking_${booking._id}`).emit("booking:statusUpdated", {
    //     bookingId: booking._id,
    //     status: booking.status,
    //     booking: populatedBooking,
    //   });
    // }

    return res.status(200).json({
      success: true,
      message: `Booking status updated to "${nextStatus}".`,
      booking: populatedBooking,
    });
  } catch (error) {
    console.error("updateBookingStatusByProvider error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update booking status.",
    });
  }
};
