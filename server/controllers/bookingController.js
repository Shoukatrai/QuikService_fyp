import { getIO } from "../config/socket.js";

// Demo booking data
const bookings = [
  {
    id: "booking-101",
    customerId: "customer-1",
    providerId: "provider-1",
    service: "Home Cleaning",
    status: "Pending",
  },
];

// Get all bookings
export const getBookings = (req, res) => {
  const userId = String(req.user.id);
  const role = req.user.role;

  const userBookings = bookings.filter((booking) => {
    if (role === "admin") return true;

    return (
      booking.customerId === userId ||
      booking.providerId === userId
    );
  });

  res.json({
    success: true,
    data: userBookings,
  });
};

// Update booking status
export const updateBookingStatus = (req, res) => {
  const { bookingId } = req.params;
  const { status } = req.body;

  const allowedStatuses = [
    "Pending",
    "Accepted",
    "On the Way",
    "In Progress",
    "Completed",
    "Cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking status",
    });
  }

  const booking = bookings.find(
    (item) => item.id === bookingId
  );

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: "Booking not found",
    });
  }

  const userId = String(req.user.id);
  const role = req.user.role;

  // Only assigned provider or admin can update status
  if (
    role !== "admin" &&
    !(role === "provider" && booking.providerId === userId)
  ) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to update this booking",
    });
  }

  booking.status = status;

  // Notify booking participants in real time
  getIO()
    .to(`booking:${bookingId}`)
    .emit("booking:status:updated", {
      bookingId,
      status,
      updatedBy: userId,
      updatedAt: new Date(),
    });

  res.json({
    success: true,
    message: "Booking status updated",
    data: booking,
  });
};