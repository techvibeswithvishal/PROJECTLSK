// ✅ index.js (Enhanced Production-Ready)

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan"; // For request logging
import compression from "compression"; // For response compression
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import newmessageRoutes from "./routes/newMessageRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";
import schedulerRoutes from "./routes/schedulerRoutes.js";
import modeRoutes from "./routes/modeRoutes.js";
import errorHandler from "./middleware/errorHandler.js";
import db from "./config/db.js";
import { connectMongoDB } from "./config/mongo.js";

// ✅ Setup __dirname in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Load Environment Variables
dotenv.config();

// ✅ Initialize Express App
const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Security Middleware
app.use(helmet()); // Secure HTTP headers

// ✅ Permissions-Policy header for iframe & features
app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "autoplay=(self), encrypted-media=(self), accelerometer=(self), gyroscope=(self), clipboard-write=(self)"
  );
  next();
});

// ✅ Rate Limiting (Prevent brute-force / DDoS)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});
app.use(limiter);

// ✅ CORS Setup
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://projectlsk.vercel.app",
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error("CORS not allowed"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  credentials: true,
}));

// ✅ Logging & Compression
app.use(morgan("dev")); // Logs requests in dev mode
app.use(compression()); // Compress responses to save bandwidth

// ✅ Parse JSON & URL-encoded request bodies
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ✅ Connect to Databases
(async () => {
  try {
    await connectMongoDB();
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    process.exit(1);
  }

  try {
    await db.query("SELECT 1"); // Test PostgreSQL connection
    console.log("✅ PostgreSQL Connected");
  } catch (error) {
    console.error("❌ PostgreSQL Connection Failed:", error.message);
    process.exit(1);
  }
})();

// ✅ Serve Static Files (Optional for frontend build)
app.use(express.static(path.join(__dirname, "public")));

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/newmessages", newmessageRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/scheduler", schedulerRoutes);
app.use("/api/modes", modeRoutes); // ✅ Modes route

// ✅ Serve Static JSON Example
app.get("/api/newexample", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "newexample.json"));
});

// ✅ Root Route
app.get("/", (req, res) => {
  res.send("🚀 Backend running: Text-to-Text, Voice-to-Voice & Scheduler API");
});

// ✅ 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ✅ Global Error Handler
app.use(errorHandler);

// ✅ Start Server
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT} (${process.env.NODE_ENV || "development"})`);
});
