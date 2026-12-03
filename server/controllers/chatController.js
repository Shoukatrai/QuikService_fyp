import { getIO } from "../config/socket.js";

// Demo message storage
const messages = [];

export const getMessages = (req, res) => {
  const { bookingId } = req.params;

  const bookingMessages = messages.filter(
    (message) => message.bookingId === bookingId
  );

  res.json({
    success: true,
    data: bookingMessages,
  });
};

export const sendMessage = (req, res) => {
  const { bookingId } = req.params;
  const { message } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Message is required",
    });
  }

  const newMessage = {
    id: Date.now().toString(),
    bookingId,
    senderId: String(req.user.id),
    message: message.trim(),
    createdAt: new Date(),
  };

  messages.push(newMessage);

  getIO()
    .to(`booking:${bookingId}`)
    .emit("chat:receive", newMessage);

  res.status(201).json({
    success: true,
    data: newMessage,
  });
};