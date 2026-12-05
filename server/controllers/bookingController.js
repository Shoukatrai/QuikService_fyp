import Booking from "../models/Bookings.js";
import Service from "../models/Service.js";

const ALLOWED_STATUSES = [
  "pending",
  "accepted",
  "on_the_way",
  "in_progress",
  "completed",
  "cancelled",
  "rejected",
];

export const createBooking = async (req, res) => {
  try {
    const customerId = req.user._id || req.user.id;
    console.log("cutomer Id", customerId);
    const {
      serviceId,
      providerId: bodyProviderId,
      scheduledDate,
      timeSlot,
      address,
      notes = "",
      amount: bodyAmount,
    } = req.body;

    if (!serviceId || !scheduledDate || !timeSlot || !address) {
      return res.status(400).json({
        success: false,
        message:
          "serviceId, scheduledDate, timeSlot, and address are required.",
      });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found.",
      });
    }

    const providerId = bodyProviderId || service.providerId;

    if (!providerId) {
      return res.status(400).json({
        success: false,
        message: "Provider not found for this service.",
      });
    }

    const amount =
      Number(bodyAmount ?? service.price ?? service.startingPrice ?? 0) || 0;

    const booking = await Booking.create({
      customerId,
      providerId,
      serviceId: service._id,
      scheduledDate,
      timeSlot: String(timeSlot).trim(),
      address: String(address).trim(),
      notes: String(notes).trim(),
      amount,
      status: "pending",
    });

    // getIO()
    //   ?.to(`provider:${String(providerId)}`)
    //   .emit("booking:created", {
    //     bookingId: booking._id,
    //     booking,
    //   });

    return res.status(201).json({
      success: true,
      message: "Booking request submitted successfully.",
      data: booking,
    });
  } catch (error) {
    console.error("createBooking error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create booking.",
    });
  }
};

export const getBookings = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const role = req.user.role;

    const filter =
      role === "admin"
        ? {}
        : {
            $or: [{ customerId: userId }, { providerId: userId }],
          };

    const userBookings = await Booking.find(filter)
      .populate("serviceId", "title category price image")
      .populate("customerId", "name email avatar")
      .populate("providerId", "name email avatar isVerified")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: userBookings.length,
      data: userBookings,
    });
  } catch (error) {
    console.error("getBookings error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch bookings.",
    });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, note = "" } = req.body;
    const normalizedStatus = String(status || "")
      .trim()
      .toLowerCase();

    if (!ALLOWED_STATUSES.includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status.",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    const userId = String(req.user._id || req.user.id);
    const role = req.user.role;

    const isProviderOwner =
      role === "provider" && String(booking.providerId) === userId;
    const isCustomerOwner =
      role === "customer" && String(booking.customerId) === userId;

    if (role === "admin") {
      // allowed
    } else if (isProviderOwner) {
      // allowed
    } else if (isCustomerOwner && normalizedStatus === "cancelled") {
      // allowed
    } else {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this booking.",
      });
    }

    booking.status = normalizedStatus;
    booking.milestoneHistory.push({
      status: normalizedStatus,
      note: note.trim() || `Status updated to ${normalizedStatus}`,
      updatedBy: req.user._id || req.user.id,
      updatedAt: new Date(),
    });

    await booking.save();

    getIO()?.to(`booking:${bookingId}`).emit("booking:status:updated", {
      bookingId,
      status: normalizedStatus,
      milestoneHistory: booking.milestoneHistory,
      updatedBy: userId,
      updatedAt: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: "Booking status updated.",
      data: booking,
    });
  } catch (error) {
    console.error("updateBookingStatus error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update booking status.",
    });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const booking = await Booking.findById(req.params.id)
      .populate("customerId", "name email phone address")
      .populate("providerId", "name email phone")
      .populate("serviceId", "title category subCategory price duration");

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }

    const isOwner =
      String(booking.customerId?._id || booking.customerId) ===
        String(userId) ||
      String(booking.providerId?._id || booking.providerId) ===
        String(userId) ||
      req.user?.role === "admin";

    if (!isOwner) {
      return res
        .status(403)
        .json({ success: false, message: "Access denied." });
    }

    return res.status(200).json({ success: true, booking });
  } catch (error) {
    console.log("getBookingById error:", error);rs
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch booking." });
  }
};

export const cancelBookingByCustomer = async (req, res) => {
  try {
    const customerId = req.user?._id || req.user?.id;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found." });
    }

    if (String(booking.customerId) !== String(customerId)) {
      return res
        .status(403)
        .json({ success: false, message: "Access denied." });
    }

    if (!["pending", "accepted"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel booking in "${booking.status}" status.`,
      });
    }

    booking.status = "cancelled";
    booking.cancellationReason =
      String(req.body.reason || "").trim() || "Cancelled by customer";

    if (Array.isArray(booking.statusHistory)) {
      booking.statusHistory.push({
        status: "cancelled",
        updatedBy: customerId,
        role: "customer",
        note: booking.cancellationReason,
        timestamp: new Date(),
      });
    }

    await booking.save();
    return res.status(200).json({ success: true, booking });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to cancel booking." });
  }
};
