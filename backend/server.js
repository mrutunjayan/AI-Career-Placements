
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({
  path: fileURLToPath(new URL("./.env", import.meta.url))
});

if (!process.env.JWT_SECRET) {
  throw new Error(
    "JWT_SECRET is required. Set it in backend/.env or the server environment."
  );
}

import express from "express";
import http from "http";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import connectDB from "./config/db.js";
import initializeSocket from "./socket.js";

import {
  notFound,
  errorHandler
} from "./Middleware/errorMiddleware.js";

// Import routes
import authRoutes from "./Routes/authRoutes.js";
import studentRoutes from "./Routes/studentRoutes.js";
import recruiterRoutes from "./Routes/recruiterRoutes.js";
import jobRoutes from "./Routes/jobRoutes.js";
import applicationRoutes from "./Routes/applicationRoutes.js";
import resumeRoutes from "./Routes/resumeRoutes.js";
import interviewRoutes from "./Routes/interviewRoutes.js";
import adminRoutes from "./Routes/adminRoutes.js";
import notificationRoutes from "./Routes/notificationRoutes.js";
import conversationRoutes from "./Routes/conversationRoutes.js";
import groupDiscussionRoutes from "./Routes/groupDiscussionRoutes.js";

const app = express();
const server = http.createServer(app);

// ================= SECURITY =================
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

// ================= BODY PARSING =================
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "10mb"
}));

app.use(cookieParser());

// ================= RATE LIMIT =================
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

app.use("/api", apiLimiter);

// ================= HEALTH CHECK =================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to CareerAI Backend API"
  });
});

// ================= API ROUTES =================
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/recruiters", recruiterRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/group-discussions", groupDiscussionRoutes);

// ================= ERROR HANDLING =================
app.use(notFound);
app.use(errorHandler);

// ================= START SERVER =================
const startServer = async () => {
  try {
    await connectDB();

    const io = initializeSocket(server);

    // Make Socket.IO available inside controllers
    app.set("io", io);

    const PORT = process.env.PORT || 5000;

    server.listen(PORT, () => {
      console.log(`CareerAI server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();


