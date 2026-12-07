import SupportTicket from "../models/SupportTicket.js";

// POST /api/support/tickets
export const createSupportTicket = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { subject, category = "Verification & Account", message } = req.body;

    const cleanSubject = String(subject || "").trim();
    const cleanMessage = String(message || "").trim();
    const cleanCategory = String(category || "Verification & Account").trim();

    if (cleanSubject.length < 3 || cleanSubject.length > 120) {
      return res.status(400).json({
        message: "Subject 3 se 120 characters ke darmiyan hona chahiye.",
      });
    }

    if (cleanMessage.length < 5 || cleanMessage.length > 1000) {
      return res.status(400).json({
        message:
          "Message kam az kam 5 aur zyada se zyada 1000 characters ka hona chahiye.",
      });
    }

    const ticket = await SupportTicket.create({
      user: userId,
      role: req.user.role || "provider",
      category: cleanCategory,
      subject: cleanSubject,
      message: cleanMessage,
    });

    return res.status(201).json({
      success: true,
      message: "Support ticket successfully create ho gayi hai.",
      ticket,
    });
  } catch (error) {
    console.error("createSupportTicket error:", error);
    return res.status(500).json({
      message: "Support ticket submit karne mein server error aaya.",
    });
  }
};

// GET /api/support/tickets (logged-in user ke apne tickets)
export const getMySupportTickets = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;

    const tickets = await SupportTicket.find({ user: userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error("getMySupportTickets error:", error);
    return res.status(500).json({
      message: "Support tickets fetch karne mein masla aaya.",
    });
  }
};

// GET /api/admin/support/tickets (admin oversight)
export const getAllSupportTickets = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }

    const tickets = await SupportTicket.find(filter)
      .populate("user", "name email role isVerified verificationStatus")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      tickets,
    });
  } catch (error) {
    console.error("getAllSupportTickets error:", error);
    return res.status(500).json({
      message: "Admin support tickets load karne mein masla aaya.",
    });
  }
};

// PATCH /api/admin/support/tickets/:ticketId
export const updateSupportTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status, adminReply } = req.body;

    const allowedStatuses = ["open", "in_review", "resolved", "closed"];
    const updates = {};

    if (status !== undefined) {
      const cleanStatus = String(status).toLowerCase();
      if (!allowedStatuses.includes(cleanStatus)) {
        return res.status(400).json({ message: "Invalid ticket status." });
      }
      updates.status = cleanStatus;
    }

    if (adminReply !== undefined) {
      updates.adminReply = String(adminReply).trim().slice(0, 1000);
    }

    const ticket = await SupportTicket.findByIdAndUpdate(
      ticketId,
      { $set: updates },
      { new: true, runValidators: true },
    ).populate("user", "name email role isVerified verificationStatus");

    if (!ticket) {
      return res.status(404).json({ message: "Support ticket nahi mila." });
    }

    return res.status(200).json({
      success: true,
      message: "Support ticket update ho gaya hai.",
      ticket,
    });
  } catch (error) {
    console.error("updateSupportTicket error:", error);
    return res.status(500).json({
      message: "Support ticket update karne mein server error aaya.",
    });
  }
};
