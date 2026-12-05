
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "./Models/User.js";
import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

const getCookieToken = (cookieHeader = "") => {
  const tokenCookie = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith("token="));
  return tokenCookie ? decodeURIComponent(tokenCookie.slice("token=".length)) : null;
};

const userRoom = (userId) => userId.toString();
const conversationRoom = (conversationId) => `conversation:${conversationId}`;

const belongsToConversation = (conversation, userId) =>
  conversation.student.toString() === userId ||
  conversation.recruiter.toString() === userId;

const initializeSocket = (server) => {
  const onlineCounts = new Map();
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true
    }
  });

  // Authenticate Socket.IO connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token ||
        getCookieToken(socket.handshake.headers.cookie);

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const user = await User.findById(decoded.id).select("role isActive");
      if (!user || !user.isActive) {
        return next(new Error("Invalid or inactive account"));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;

      next();

    } catch (error) {
      next(new Error("Invalid or expired socket token"));
    }
  });

  // Connect user to private room
  io.on("connection", (socket) => {
    const room = userRoom(socket.userId);

    socket.join(room);
    socket.join(`role:${socket.userRole}`);
    const activeSockets = (onlineCounts.get(socket.userId) || 0) + 1;
    onlineCounts.set(socket.userId, activeSockets);
    if (activeSockets === 1) {
      io.emit("presence:update", { userId: socket.userId, online: true });
    }

    socket.on("chat:join", async ({ conversationId } = {}, acknowledge = () => {}) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !belongsToConversation(conversation, socket.userId)) {
          return acknowledge({ success: false, message: "Conversation access denied." });
        }
        socket.join(conversationRoom(conversationId));
        acknowledge({ success: true });
      } catch {
        acknowledge({ success: false, message: "Unable to join conversation." });
      }
    });

    socket.on("chat:leave", ({ conversationId } = {}) => {
      if (conversationId) socket.leave(conversationRoom(conversationId));
    });

    socket.on("presence:query", async ({ conversationId } = {}) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !belongsToConversation(conversation, socket.userId)) return;
        const otherUserId = conversation.student.toString() === socket.userId
          ? conversation.recruiter.toString()
          : conversation.student.toString();
        socket.emit("presence:update", {
          userId: otherUserId,
          online: (onlineCounts.get(otherUserId) || 0) > 0
        });
      } catch {
        // Presence is best-effort; the conversation remains available.
      }
    });

    socket.on("chat:send", async ({ conversationId, text } = {}, acknowledge = () => {}) => {
      try {
        const messageText = typeof text === "string" ? text.trim() : "";
        if (!conversationId || !messageText || messageText.length > 3000) {
          return acknowledge({ success: false, message: "Message must be between 1 and 3000 characters." });
        }

        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !belongsToConversation(conversation, socket.userId)) {
          return acknowledge({ success: false, message: "Conversation access denied." });
        }

        const message = await Message.create({
          conversation: conversation._id,
          sender: socket.userId,
          text: messageText
        });
        const senderIsStudent = conversation.student.toString() === socket.userId;
        const unreadField = senderIsStudent ? "unreadForRecruiter" : "unreadForStudent";
        const recipientId = senderIsStudent
          ? conversation.recruiter.toString()
          : conversation.student.toString();
        conversation.lastMessage = messageText.slice(0, 240);
        conversation.lastMessageAt = message.createdAt;
        conversation[unreadField] += 1;
        await conversation.save();

        const populatedMessage = await message.populate("sender", "name avatar");
        io.to(conversationRoom(conversationId)).emit("chat:message", populatedMessage);
        io.to(recipientId).emit("chat:notification", {
          conversationId,
          message: populatedMessage,
          unreadCount: conversation[unreadField]
        });
        acknowledge({ success: true, message: populatedMessage });
      } catch {
        acknowledge({ success: false, message: "Unable to send message." });
      }
    });

    socket.on("chat:read", async ({ conversationId } = {}) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        if (!conversation || !belongsToConversation(conversation, socket.userId)) return;
        const unreadField = conversation.student.toString() === socket.userId
          ? "unreadForStudent"
          : "unreadForRecruiter";
        conversation[unreadField] = 0;
        await conversation.save();
        await Message.updateMany(
          { conversation: conversation._id, sender: { $ne: socket.userId }, readAt: null },
          { $set: { readAt: new Date() } }
        );
        io.to(conversationRoom(conversationId)).emit("chat:read", {
          conversationId,
          userId: socket.userId
        });
      } catch {
        // A later history fetch will reconcile read state.
      }
    });

    socket.on("disconnect", () => {
      const remainingSockets = Math.max((onlineCounts.get(socket.userId) || 1) - 1, 0);
      if (remainingSockets === 0) {
        onlineCounts.delete(socket.userId);
        io.emit("presence:update", { userId: socket.userId, online: false });
      } else {
        onlineCounts.set(socket.userId, remainingSockets);
      }
    });
  });

  return io;
};

export default initializeSocket;
